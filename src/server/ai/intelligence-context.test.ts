import { beforeEach, describe, expect, it, vi } from "vitest";

const mockExecute = vi.fn();
const mockWithRLS = vi.fn();

vi.mock("@/shared/db/rls", () => ({
  withRLS: (...args: unknown[]) => mockWithRLS(...args),
}));

const PROJECT_ID = "11111111-1111-4111-8111-111111111111";
const INVESTIGATION_ID = "22222222-2222-4222-8222-222222222222";
const FINDING_ID = "33333333-3333-4333-8333-333333333333";

const BASE_DATA = {
  project: { id: PROJECT_ID, name: "Acme", domain: "acme.test" },
  investigation: {
    id: INVESTIGATION_ID,
    target: "acme.test",
    targetType: "domain",
    status: "completed",
    score: 61,
    summary: "Summary",
  },
  selectedFinding: {
    id: FINDING_ID,
    investigationId: INVESTIGATION_ID,
    title: "DMARC ausente",
  },
  findings: [{ id: "finding-1", title: "SPF ausente" }],
};

function createTx() {
  return { execute: mockExecute };
}

describe("loadIntelligenceCopilotContext", () => {
  let loadIntelligenceCopilotContext: typeof import("./intelligence-context").loadIntelligenceCopilotContext;

  beforeEach(async () => {
    vi.clearAllMocks();
    mockWithRLS.mockImplementation(async (_userId: string, callback: (tx: unknown) => unknown) =>
      callback(createTx()),
    );
    mockExecute.mockResolvedValue({ rows: [{ data: BASE_DATA }] });
    ({ loadIntelligenceCopilotContext } = await import("./intelligence-context"));
  });

  it("returns an empty context without querying when there are no active IDs", async () => {
    await expect(loadIntelligenceCopilotContext("user-1", {})).resolves.toEqual({
      projects: [],
      summary: { totalProjects: 0 },
      investigation: null,
      findings: [],
    });
    expect(mockWithRLS).not.toHaveBeenCalled();
  });

  it("resuelve proyecto, investigación y hallazgos en UN solo statement (TD-28)", async () => {
    mockExecute.mockResolvedValueOnce({
      rows: [{ data: { ...BASE_DATA, selectedFinding: null } }],
    });
    const context = await loadIntelligenceCopilotContext("user-1", {
      projectId: PROJECT_ID,
      investigationId: INVESTIGATION_ID,
    });

    expect(mockWithRLS).toHaveBeenCalledWith("user-1", expect.any(Function));
    expect(mockExecute).toHaveBeenCalledTimes(1);
    expect(context).toMatchObject({
      project: { id: PROJECT_ID, name: "Acme", domain: "acme.test" },
      investigation: { id: INVESTIGATION_ID, score: 61 },
      findings: [{ id: "finding-1", title: "SPF ausente" }],
    });
    expect(context).not.toHaveProperty("selectedFinding");
  });

  it("conflatea un proyecto ausente o inaccesible con not found (CTE devuelve project null)", async () => {
    mockExecute.mockResolvedValueOnce({
      rows: [
        {
          data: {
            project: null,
            investigation: null,
            selectedFinding: null,
            findings: [],
          },
        },
      ],
    });

    await expect(
      loadIntelligenceCopilotContext("user-1", { projectId: PROJECT_ID }),
    ).resolves.toBeNull();
    expect(mockExecute).toHaveBeenCalledTimes(1);
  });

  it("rechaza una investigación ausente o de otro proyecto", async () => {
    mockExecute.mockResolvedValueOnce({
      rows: [
        {
          data: {
            project: BASE_DATA.project,
            investigation: null,
            selectedFinding: null,
            findings: [],
          },
        },
      ],
    });

    await expect(
      loadIntelligenceCopilotContext("user-1", {
        projectId: PROJECT_ID,
        investigationId: INVESTIGATION_ID,
      }),
    ).resolves.toBeNull();
  });

  it("no resuelve una investigación sin proyecto", async () => {
    await expect(
      loadIntelligenceCopilotContext("user-1", { investigationId: INVESTIGATION_ID }),
    ).resolves.toBeNull();
    expect(mockWithRLS).not.toHaveBeenCalled();
  });

  it("resuelve /finding por ID dentro del proyecto autorizado", async () => {
    const context = await loadIntelligenceCopilotContext("user-1", {
      projectId: PROJECT_ID,
      investigationId: INVESTIGATION_ID,
      findingId: FINDING_ID,
    });

    expect(mockExecute).toHaveBeenCalledTimes(1);
    expect(context).toMatchObject({
      project: { id: PROJECT_ID },
      selectedFinding: { id: FINDING_ID, title: "DMARC ausente" },
    });
  });

  it("conflatea un hallazgo ajeno o inexistente con not found", async () => {
    mockExecute.mockResolvedValueOnce({
      rows: [
        {
          data: {
            project: BASE_DATA.project,
            investigation: null,
            selectedFinding: null,
            findings: [],
          },
        },
      ],
    });

    await expect(
      loadIntelligenceCopilotContext("user-1", {
        projectId: PROJECT_ID,
        findingId: FINDING_ID,
      }),
    ).resolves.toBeNull();
  });

  it("rechaza un hallazgo que no pertenece a la investigación indicada", async () => {
    mockExecute.mockResolvedValueOnce({
      rows: [
        {
          data: {
            project: BASE_DATA.project,
            investigation: BASE_DATA.investigation,
            selectedFinding: null,
            findings: [],
          },
        },
      ],
    });

    await expect(
      loadIntelligenceCopilotContext("user-1", {
        projectId: PROJECT_ID,
        investigationId: INVESTIGATION_ID,
        findingId: FINDING_ID,
      }),
    ).resolves.toBeNull();
  });

  it("no resuelve un hallazgo sin proyecto", async () => {
    await expect(
      loadIntelligenceCopilotContext("user-1", { findingId: FINDING_ID }),
    ).resolves.toBeNull();
    expect(mockWithRLS).not.toHaveBeenCalled();
  });

  it("tolera un resultado sin filas como no encontrado", async () => {
    mockExecute.mockResolvedValueOnce({ rows: [] });
    await expect(
      loadIntelligenceCopilotContext("user-1", { projectId: PROJECT_ID }),
    ).resolves.toBeNull();
  });
});
