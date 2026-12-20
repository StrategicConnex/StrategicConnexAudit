import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { createClient } from "@/shared/lib/supabase/server";
import { withRLS } from "@/shared/db/rls";
import type { DbExecutor } from "@/shared/db/executor";
import { loadScorecard } from "@/server/compliance/service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const projectId = new URL(request.url).searchParams.get("projectId");
  if (!projectId) return NextResponse.json({ error: "projectId requerido" }, { status: 400 });

  return withRLS(user.id, async (tx: DbExecutor) => {
    const scorecard = await loadScorecard(tx, user.id, projectId);
    if (!scorecard) return NextResponse.json({ error: "not_found" }, { status: 404 });

    const pack = {
      frameworkId: scorecard.frameworkId,
      generatedAt: new Date().toISOString(),
      disclaimer: "Autoevaluación asistida por SCAUDIT; no constituye certificación ISO 27001.",
      scorecard,
    };
    const packJson = JSON.stringify(pack, null, 2);
    const sha256 = createHash("sha256").update(packJson).digest("hex");

    return new NextResponse(packJson, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="iso27001-evidence-pack-${projectId.slice(0, 8)}.json"`,
        "X-SHA256": sha256,
        "Cache-Control": "no-store",
      },
    });
  });
}
