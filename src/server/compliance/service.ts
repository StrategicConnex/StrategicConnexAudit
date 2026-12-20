import { and, eq } from "drizzle-orm";
import { projects } from "@/shared/db/schemas";
import { intelligenceFindings } from "@/shared/db/schemas/intelligence";
import { remediationActions } from "@/shared/db/schemas/remediation";
import { complianceAttestations } from "@/shared/db/schemas/compliance";
import type { DbExecutor } from "@/shared/db/executor";
import { ISO27001_ANNEX_A } from "./catalog/iso27001-annex-a";
import { buildScorecard, type FindingLike, type Scorecard } from "./engine";

/**
 * Carga el scorecard ISO 27001 de un proyecto bajo la transacción RLS del
 * llamante. Devuelve null si el proyecto no existe o no es del usuario.
 */
export async function loadScorecard(
  tx: DbExecutor,
  userId: string,
  projectId: string
): Promise<Scorecard | null> {
  const [project] = await tx
    .select({ id: projects.id })
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.ownerId, userId)))
    .limit(1);
  if (!project) return null;

  const [findings, remediations, attestations] = await Promise.all([
    tx
      .select({
        id: intelligenceFindings.id,
        projectId: intelligenceFindings.projectId,
        severity: intelligenceFindings.severity,
        status: intelligenceFindings.status,
        title: intelligenceFindings.title,
        evidence: intelligenceFindings.evidence,
      })
      .from(intelligenceFindings)
      .where(eq(intelligenceFindings.projectId, projectId))
      .limit(1000),
    tx
      .select({
        status: remediationActions.status,
        title: remediationActions.title,
        vulnerabilityTitle: remediationActions.vulnerabilityTitle,
        assessmentId: remediationActions.assessmentId,
      })
      .from(remediationActions)
      .where(eq(remediationActions.projectId, projectId))
      .limit(1000),
    tx
      .select()
      .from(complianceAttestations)
      .where(
        and(
          eq(complianceAttestations.projectId, projectId),
          eq(complianceAttestations.frameworkId, ISO27001_ANNEX_A.id)
        )
      ),
  ]);

  return buildScorecard(
    ISO27001_ANNEX_A.controls,
    {
      openFindings: findings.filter((f) => f.status === "open") as FindingLike[],
      verifiedRemediations: remediations.filter((r) => r.status === "verified"),
    },
    attestations.map((a) => ({
      controlCode: a.controlCode,
      status: a.status,
      note: a.note,
      evidenceUrl: a.evidenceUrl,
    }))
  );
}
