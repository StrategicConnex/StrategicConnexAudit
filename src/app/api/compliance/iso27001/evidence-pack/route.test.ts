import { describe, expect, it, vi, beforeEach } from "vitest";
import { createHash } from "node:crypto";

const getUser = vi.fn();
const loadScorecard = vi.fn();

vi.mock("@/shared/lib/supabase/server", () => ({
  createClient: () => ({ auth: { getUser } }),
}));

vi.mock("@/shared/db/rls", () => ({
  withRLS: async (_userId: string, cb: (tx: unknown) => Promise<Response>) => cb({}),
}));

vi.mock("@/server/compliance/service", () => ({
  loadScorecard: (...args: unknown[]) => loadScorecard(...args),
}));

describe("GET /api/compliance/iso27001/evidence-pack", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  it("401 sin sesión", async () => {
    getUser.mockResolvedValue({ data: { user: null } });
    const { GET } = await import("./route");
    const res = await GET(new Request("http://t/api?projectId=p1") as never);
    expect(res.status).toBe(401);
  });

  it("400 sin projectId", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    const { GET } = await import("./route");
    const res = await GET(new Request("http://t/api") as never);
    expect(res.status).toBe(400);
  });

  it("404 sin proyecto", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    loadScorecard.mockResolvedValue(null);
    const { GET } = await import("./route");
    const res = await GET(new Request("http://t/api?projectId=pX") as never);
    expect(res.status).toBe(404);
  });

  it("200 con JSON, adjunto y X-SHA256 verificable", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    loadScorecard.mockResolvedValue({
      frameworkId: "iso27001-annex-a",
      percent: 0,
      verdict: "critical",
      totals: {},
      controls: [],
    });
    const { GET } = await import("./route");
    const res = await GET(new Request("http://t/api?projectId=p12345678-abcd") as never);
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Disposition")).toContain("iso27001-evidence-pack-p1234567.json");
    const text = await res.text();
    expect(res.headers.get("X-SHA256")).toBe(createHash("sha256").update(text).digest("hex"));
    const body = JSON.parse(text);
    expect(body.disclaimer).toContain("no constituye certificación ISO 27001");
    expect(body.scorecard.frameworkId).toBe("iso27001-annex-a");
  });
});
