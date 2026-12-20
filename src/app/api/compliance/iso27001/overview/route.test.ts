import { describe, expect, it, vi, beforeEach } from "vitest";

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

describe("GET /api/compliance/iso27001/overview", () => {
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
    expect(loadScorecard).not.toHaveBeenCalled();
  });

  it("404 si el proyecto no es del usuario (ownership)", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    loadScorecard.mockResolvedValue(null);
    const { GET } = await import("./route");
    const res = await GET(new Request("http://t/api?projectId=pX") as never);
    expect(res.status).toBe(404);
  });

  it("200 con scorecard", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    loadScorecard.mockResolvedValue({ frameworkId: "iso27001-annex-a", percent: 0, verdict: "critical", totals: {}, controls: [] });
    const { GET } = await import("./route");
    const res = await GET(new Request("http://t/api?projectId=p1") as never);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.scorecard.frameworkId).toBe("iso27001-annex-a");
  });
});
