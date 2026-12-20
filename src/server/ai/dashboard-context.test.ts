import { beforeEach, describe, expect, it, vi } from "vitest";

const mockExecute = vi.fn();
const mockWithRLS = vi.fn();

vi.mock("@/shared/db/rls", () => ({
  withRLS: (...args: unknown[]) => mockWithRLS(...args),
}));

const PROJECT_ID = "11111111-1111-4111-8111-111111111111";

const BASE_DATA = {
  projects: [
    {
      id: PROJECT_ID,
      name: "Acme",
      domain: "acme.test",
      latestAudit: {
        id: "44444444-4444-4444-8444-444444444444",
        status: "completed",
        healthScore: 85,
        criticalIssues: 1,
        warningIssues: 0,
      },
      integrations: [{ type: "slack", status: "connected" }],
    },
  ],
  summary: { totalProjects: 1, totalCriticalIssues: 1, totalWarningIssues: 0 },
};

function createTx() {
  return { execute: mockExecute };
}

describe("loadDashboardCopilotContext", () => {
  let loadDashboardCopilotContext: typeof import("./dashboard-context").loadDashboardCopilotContext;

  beforeEach(async () => {
    vi.clearAllMocks();
    mockWithRLS.mockImplementation(async (_userId: string, callback: (tx: unknown) => unknown) =>
      callback(createTx()),
    );
    mockExecute.mockResolvedValue({ rows: [{ data: BASE_DATA }] });
    ({ loadDashboardCopilotContext } = await import("./dashboard-context"));
  });

  it("resuelve el contexto del dashboard en UN solo statement bajo RLS (TD-24)", async () => {
    const context = await loadDashboardCopilotContext("user-1", [PROJECT_ID]);

    expect(mockWithRLS).toHaveBeenCalledWith("user-1", expect.any(Function));
    expect(mockExecute).toHaveBeenCalledTimes(1);
    expect(context).toEqual(BASE_DATA);
  });

  it("devuelve un contexto vacío seguro si la consulta no trae datos", async () => {
    mockExecute.mockResolvedValueOnce({ rows: [] });

    await expect(loadDashboardCopilotContext("user-1", [])).resolves.toEqual({
      projects: [],
      summary: { totalProjects: 0, totalCriticalIssues: 0, totalWarningIssues: 0 },
    });
  });

  it("tolera un payload parcial sin romper la forma esperada", async () => {
    mockExecute.mockResolvedValueOnce({
      rows: [{ data: { projects: null, summary: { totalProjects: "2" } } }],
    });

    await expect(loadDashboardCopilotContext("user-1", [])).resolves.toEqual({
      projects: [],
      summary: { totalProjects: 2, totalCriticalIssues: 0, totalWarningIssues: 0 },
    });
  });

  it("limita los IDs enviados al tope del contexto", async () => {
    const ids = Array.from({ length: 60 }, (_, i) =>
      `11111111-1111-4111-8111-${String(i).padStart(12, "0")}`,
    );

    await loadDashboardCopilotContext("user-1", ids);

    expect(mockExecute).toHaveBeenCalledTimes(1);
    expect(mockExecute.mock.calls[0]).toHaveLength(1);
  });

  it("propaga el error de infraestructura sin fabricar un contexto falso", async () => {
    mockExecute.mockRejectedValueOnce(new Error("db down"));

    await expect(loadDashboardCopilotContext("user-1", [PROJECT_ID])).rejects.toThrow("db down");
  });
});
