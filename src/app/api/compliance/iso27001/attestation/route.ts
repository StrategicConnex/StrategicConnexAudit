import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { createClient } from "@/shared/lib/supabase/server";
import { withRLS } from "@/shared/db/rls";
import type { DbExecutor } from "@/shared/db/executor";
import { projects, users } from "@/shared/db/schemas";
import { complianceAttestations } from "@/shared/db/schemas/compliance";
import { ISO27001_ANNEX_A } from "@/server/compliance/catalog/iso27001-annex-a";

export const dynamic = "force-dynamic";

const BODY = z
  .object({
    projectId: z.string().uuid(),
    controlCode: z.string().regex(/^A\.(5|6|7|8)\.\d{1,2}$/),
    status: z.enum(["compliant", "non_compliant", "not_applicable"]),
    note: z.string().min(1).max(4000).nullish(),
    evidenceUrl: z
      .string()
      .url()
      .refine((u) => u.startsWith("https://"), "https requerido")
      .nullish(),
  })
  .superRefine((v, ctx) => {
    if (v.status !== "compliant" && !v.note?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["note"],
        message: "note requerida para non_compliant / not_applicable",
      });
    }
  });

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const parsed = BODY.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const { projectId, controlCode, status, note, evidenceUrl } = parsed.data;

  if (!ISO27001_ANNEX_A.controls.some((c) => c.code === controlCode)) {
    return NextResponse.json({ error: "control_invalido" }, { status: 400 });
  }

  return withRLS(user.id, async (tx: DbExecutor) => {
    const [actor] = await tx
      .select({ role: users.role })
      .from(users)
      .where(eq(users.id, user.id))
      .limit(1);
    if (!actor || actor.role !== "admin") {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }

    const [project] = await tx
      .select({ id: projects.id })
      .from(projects)
      .where(and(eq(projects.id, projectId), eq(projects.ownerId, user.id)))
      .limit(1);
    if (!project) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    const values = {
      projectId,
      frameworkId: ISO27001_ANNEX_A.id,
      controlCode,
      status,
      note: note ?? null,
      evidenceUrl: evidenceUrl ?? null,
      assertedBy: user.id,
      updatedAt: new Date(),
    };

    const [saved] = await tx
      .insert(complianceAttestations)
      .values(values)
      .onConflictDoUpdate({
        target: [
          complianceAttestations.projectId,
          complianceAttestations.frameworkId,
          complianceAttestations.controlCode,
        ],
        set: {
          status: values.status,
          note: values.note,
          evidenceUrl: values.evidenceUrl,
          assertedBy: values.assertedBy,
          updatedAt: values.updatedAt,
        },
      })
      .returning({ id: complianceAttestations.id, status: complianceAttestations.status });

    return NextResponse.json({ success: true, attestation: saved });
  });
}
