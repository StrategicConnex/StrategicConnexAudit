import { and, eq, isNull } from "drizzle-orm";
import { directDb } from "@/shared/db";
import { execBriefs } from "@/shared/db/schemas/exec-briefs";

/**
 * exec-brief-store.ts — Persistencia de resúmenes ejecutivos (Sprint 3, idea #2).
 *
 * Vive fuera de `src/shared/db/schemas/exec-briefs.ts` para que los schemas de
 * Drizzle sean importables sin arrastrar `server-only` (drizzle-kit generate).
 */

/** Fila viva del proyecto o null. */
export async function findLatestBrief(projectId: string) {
  const [row] = await directDb
    .select()
    .from(execBriefs)
    .where(and(eq(execBriefs.projectId, projectId), isNull(execBriefs.replacedAt)))
    .limit(1);
  return row ?? null;
}

/**
 * Persiste un brief: cierra la fila viva previa (replaced_at=now) e inserta
 * la nueva. Idempotente ante carreras: si el índice único parcial rechaza la
 * inserción con 23505 (otra fila viva ganó la carrera entre nuestro cierre
 * y nuestro insert), se devuelve la ganadora sin tocarla —cerrarla dejaría
 * cero filas vivas—. Devuelve la fila viva resultante.
 */
export async function upsertExecBrief(input: {
  projectId: string;
  content: string;
  isFallback: boolean;
  modelUsed: string | null;
  promptVersion: number;
  auditId: string | null;
}) {
  const now = new Date();

  // 1. Cerrar la fila viva previa (si la hay).
  await directDb
    .update(execBriefs)
    .set({ replacedAt: now })
    .where(and(eq(execBriefs.projectId, input.projectId), isNull(execBriefs.replacedAt)));

  // 2. Insertar la nueva.
  try {
    const [row] = await directDb
      .insert(execBriefs)
      .values({
        projectId: input.projectId,
        content: input.content,
        isFallback: input.isFallback,
        modelUsed: input.modelUsed,
        promptVersion: input.promptVersion,
        auditId: input.auditId,
      })
      .returning();

    return [row];
  } catch (err) {
    // Carrera perdida contra uq_exec_briefs_project_live: la ganadora ya es
    // la fila viva; devolverla en vez de propagar el 23505.
    if ((err as { code?: string }).code !== "23505") throw err;
    const winner = await findLatestBrief(input.projectId);
    if (!winner) throw err;
    return [winner];
  }
}
