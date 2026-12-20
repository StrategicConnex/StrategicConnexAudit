import { sql } from "drizzle-orm";
import { withRLS } from "@/shared/db/rls";

export interface IntelligenceContextIds {
  projectId?: string;
  investigationId?: string;
  findingId?: string;
}

const RECENT_FINDINGS_DAYS = 7;
const MAX_RECENT_FINDINGS = 25;

interface ContextPayload {
  project?: { id: string; name: string; domain: string } | null;
  investigation?: {
    id: string;
    target: string;
    targetType: string;
    status: string;
    score: number | null;
    summary: string | null;
  } | null;
  selectedFinding?: Record<string, unknown> | null;
  findings?: Array<Record<string, unknown>>;
}

/**
 * Resolve client-provided resource IDs under the authenticated user's RLS scope.
 * A null result intentionally conflates missing and inaccessible resources.
 *
 * TD-28: toda la carga (proyecto, investigación opcional, hallazgo opcional y
 * hallazgos recientes) viaja en UN statement con CTEs. Antes eran 3-4
 * roundtrips secuenciales dentro de `withRLS` (cada uno ~250 ms desde Vercel);
 * ahora la transacción son 4 roundtrips fijos: BEGIN, set_config+role, este
 * CTE y COMMIT. Las condiciones de autorización son idénticas a las queries
 * Drizzle anteriores: el proyecto debe estar activo; si se pide investigación
 * o hallazgo deben existir dentro del proyecto (y de la investigación).
 */
export async function loadIntelligenceCopilotContext(
  userId: string,
  ids: IntelligenceContextIds,
): Promise<Record<string, unknown> | null> {
  const projectId = ids.projectId;
  const investigationId = ids.investigationId ?? null;
  const findingId = ids.findingId ?? null;
  if (!projectId) {
    if (investigationId || findingId) return null;
    return {
      projects: [],
      summary: { totalProjects: 0 },
      investigation: null,
      findings: [],
    };
  }

  const since = new Date(Date.now() - RECENT_FINDINGS_DAYS * 24 * 60 * 60 * 1000);

  return withRLS(userId, async (tx) => {
    const result = await tx.execute(sql`
      WITH proj AS (
        SELECT id, name, domain
        FROM projects
        WHERE id = ${projectId}
          AND deleted_at IS NULL
          AND is_deleted = false
          AND is_hidden = false
      ),
      inv AS (
        SELECT id, target, target_type AS "targetType", status, score, summary
        FROM intelligence_investigations
        WHERE ${investigationId}::uuid IS NOT NULL
          AND id = ${investigationId}::uuid
          AND project_id = (SELECT id FROM proj)
      ),
      sel AS (
        SELECT id, investigation_id AS "investigationId", severity, title,
               description, recommendation, evidence,
               affected_asset AS "affectedAsset", created_at AS "createdAt"
        FROM intelligence_findings
        WHERE ${findingId}::uuid IS NOT NULL
          AND id = ${findingId}::uuid
          AND project_id = (SELECT id FROM proj)
          AND (${investigationId}::uuid IS NULL OR investigation_id = ${investigationId}::uuid)
      )
      SELECT jsonb_build_object(
        'project', (SELECT to_jsonb(proj) FROM proj),
        'investigation', (SELECT to_jsonb(inv) FROM inv),
        'selectedFinding', (SELECT to_jsonb(sel) FROM sel),
        'findings', COALESCE((
          SELECT jsonb_agg(to_jsonb(f) ORDER BY f."createdAt" DESC)
          FROM (
            SELECT id, investigation_id AS "investigationId", severity, title,
                   description, recommendation, evidence,
                   affected_asset AS "affectedAsset", created_at AS "createdAt"
            FROM intelligence_findings
            WHERE project_id = (SELECT id FROM proj)
              AND created_at >= ${since}
              AND (${investigationId}::uuid IS NULL OR investigation_id = ${investigationId}::uuid)
            ORDER BY created_at DESC
            LIMIT ${MAX_RECENT_FINDINGS}
          ) f
        ), '[]'::jsonb)
      ) AS data
    `);

    const rows = (
      result as unknown as { rows?: Array<{ data?: ContextPayload }> }
    ).rows;
    const data = rows?.[0]?.data;

    // Sin proyecto activo (o inaccesible bajo RLS): no encontrado.
    if (!data?.project) return null;
    // Investigación solicitada ausente/ajena (o de otro proyecto).
    if (investigationId && !data.investigation) return null;
    // Hallazgo solicitado ausente/ajeno (o de otra investigación).
    if (findingId && !data.selectedFinding) return null;

    const context: Record<string, unknown> = {
      project: data.project,
      investigation: data.investigation ?? null,
      findings: Array.isArray(data.findings) ? data.findings : [],
    };
    if (data.selectedFinding) context.selectedFinding = data.selectedFinding;
    return context;
  });
}
