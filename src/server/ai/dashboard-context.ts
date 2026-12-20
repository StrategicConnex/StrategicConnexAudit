import { sql } from "drizzle-orm";
import { withRLS } from "@/shared/db/rls";

/**
 * TD-24 - Contexto verificado del dashboard para el Copilot flotante.
 *
 * Antes, `AiCopilot` enviaba `dashboardData` construido en el cliente. El
 * servidor sólo lo delimitaba/escapaba, pero no podía verificar su integridad
 * ni acotarlo al tenant. Ahora el cliente envía únicamente los IDs de los
 * proyectos visibles (`dashboardContext.projectIds`) y este loader los
 * resuelve bajo RLS + `owner_id = userId` en UN statement (CTE), devolviendo
 * sólo agregados verificados: nombre/dominio, salud de la última auditoría,
 * conteo de issues y estado de integraciones (sin credenciales).
 */

/** Tope de IDs por petición (debe coincidir con la validación de la ruta). */
export const MAX_DASHBOARD_CONTEXT_PROJECTS = 50;

export interface DashboardCopilotProject {
  id: string;
  name: string;
  domain: string;
  latestAudit: {
    id: string;
    status: string;
    healthScore: number | null;
    criticalIssues: number;
    warningIssues: number;
  } | null;
  integrations: Array<{ type: string; status: string }>;
}

export interface DashboardCopilotContext {
  projects: DashboardCopilotProject[];
  summary: {
    totalProjects: number;
    totalCriticalIssues: number;
    totalWarningIssues: number;
  };
}

/**
 * Carga el contexto del dashboard para `userId`. Si `projectIds` tiene IDs,
 * limita la consulta a esos proyectos (los inaccesibles o de otro tenant los
 * descarta RLS + el filtro de owner). Sin IDs, devuelve los proyectos activos
 * del usuario (hasta el tope).
 */
export async function loadDashboardCopilotContext(
  userId: string,
  projectIds: string[],
): Promise<DashboardCopilotContext> {
  const limitedIds = projectIds.slice(0, MAX_DASHBOARD_CONTEXT_PROJECTS);
  const idsFilter =
    limitedIds.length > 0
      ? sql`AND p.id = ANY(ARRAY[${sql.join(
          limitedIds.map((id) => sql`${id}::uuid`),
          sql`, `,
        )}]::uuid[])`
      : sql``;

  return withRLS(userId, async (tx) => {
    const result = await tx.execute(sql`
      WITH proj AS (
        SELECT p.id, p.name, p.domain, p.created_at
        FROM projects p
        WHERE p.owner_id = ${userId}
          AND p.deleted_at IS NULL
          AND p.is_deleted = false
          AND p.is_hidden = false
          ${idsFilter}
        ORDER BY p.created_at DESC
        LIMIT ${MAX_DASHBOARD_CONTEXT_PROJECTS}
      ),
      latest_audit AS (
        SELECT DISTINCT ON (a.project_id) a.id, a.project_id, a.status
        FROM audits a
        WHERE a.project_id IN (SELECT id FROM proj)
        ORDER BY a.project_id, a.created_at DESC
      ),
      latest_completed AS (
        SELECT DISTINCT ON (a.project_id) a.id, a.project_id
        FROM audits a
        WHERE a.project_id IN (SELECT id FROM proj)
          AND a.status = 'completed'
        ORDER BY a.project_id, a.created_at DESC
      ),
      issue_stats AS (
        SELECT i.audit_id,
               COUNT(*) FILTER (WHERE i.severity = 'critical')::int AS criticals,
               COUNT(*) FILTER (WHERE i.severity = 'warning')::int AS warnings
        FROM issues i
        WHERE i.audit_id IN (SELECT id FROM latest_completed)
        GROUP BY i.audit_id
      ),
      project_integrations AS (
        SELECT i.project_id,
               jsonb_agg(
                 jsonb_build_object('type', i.type, 'status', i.status)
                 ORDER BY i.type
               ) AS integrations
        FROM integrations i
        WHERE i.project_id IN (SELECT id FROM proj)
        GROUP BY i.project_id
      ),
      projects_payload AS (
        SELECT COALESCE(
          jsonb_agg(
            jsonb_build_object(
              'id', p.id,
              'name', p.name,
              'domain', p.domain,
              'latestAudit', CASE WHEN la.id IS NOT NULL THEN jsonb_build_object(
                'id', la.id,
                'status', la.status,
                'healthScore', CASE WHEN lc.id IS NOT NULL THEN GREATEST(
                  0,
                  100 - COALESCE(ist.criticals, 0) * 15 - COALESCE(ist.warnings, 0) * 5
                ) END,
                'criticalIssues', COALESCE(ist.criticals, 0),
                'warningIssues', COALESCE(ist.warnings, 0)
              ) END,
              'integrations', COALESCE(pi.integrations, '[]'::jsonb)
            )
            ORDER BY p.created_at DESC
          ),
          '[]'::jsonb
        ) AS projects
        FROM proj p
        LEFT JOIN latest_audit la ON la.project_id = p.id
        LEFT JOIN latest_completed lc ON lc.project_id = p.id
        LEFT JOIN issue_stats ist ON ist.audit_id = lc.id
        LEFT JOIN project_integrations pi ON pi.project_id = p.id
      )
      SELECT jsonb_build_object(
        'projects', pp.projects,
        'summary', jsonb_build_object(
          'totalProjects', (SELECT COUNT(*)::int FROM proj),
          'totalCriticalIssues', COALESCE((
            SELECT SUM(ist.criticals)::int
            FROM latest_completed lc
            JOIN issue_stats ist ON ist.audit_id = lc.id
          ), 0),
          'totalWarningIssues', COALESCE((
            SELECT SUM(ist.warnings)::int
            FROM latest_completed lc
            JOIN issue_stats ist ON ist.audit_id = lc.id
          ), 0)
        )
      ) AS data
      FROM projects_payload pp
    `);

    const rows = (
      result as unknown as { rows?: Array<{ data?: DashboardCopilotContext }> }
    ).rows;
    const data = rows?.[0]?.data;

    return {
      projects: Array.isArray(data?.projects) ? data.projects : [],
      summary: {
        totalProjects: Number(data?.summary?.totalProjects ?? 0),
        totalCriticalIssues: Number(data?.summary?.totalCriticalIssues ?? 0),
        totalWarningIssues: Number(data?.summary?.totalWarningIssues ?? 0),
      },
    };
  });
}
