import { describe, expect, it, vi, beforeEach } from "vitest";

const getUser = vi.fn();
const withRLS = vi.fn();

vi.mock("@/shared/lib/supabase/server", () => ({
  createClient: () => ({ auth: { getUser } }),
}));

vi.mock("@/shared/db/rls", () => ({
  withRLS: (...args: unknown[]) => withRLS(...args),
}));

type Queued = () => Promise<unknown[]>;

function makeTx(selects: Queued[], insertResult: unknown[]) {
  let selectIndex = 0;
  const selectChain = () => {
    const q = {
      from: () => q,
      where: () => q,
      limit: () => q,
      then: (resolve: (v: unknown) => unknown, reject?: (e: unknown) => unknown) => {
        const fn = selects[selectIndex++] ?? (() => Promise.resolve([]));
        return fn().then(resolve, reject);
      },
    };
    return q;
  };
  const insertChain = {
    values: () => insertChain,
    onConflictDoUpdate: () => insertChain,
    returning: () => Promise.resolve(insertResult),
  };
  return {
    select: () => selectChain(),
    insert: () => insertChain,
  };
}

describe("POST /api/compliance/iso27001/attestation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  const post = async (body: unknown) => {
    const { POST } = await import("./route");
    return POST(
      new Request("http://t/api", { method: "POST", body: JSON.stringify(body) }) as never
    );
  };

  it("401 sin sesión", async () => {
    getUser.mockResolvedValue({ data: { user: null } });
    const res = await post({ projectId: "11111111-1111-4111-8111-111111111111", controlCode: "A.5.1", status: "compliant", note: "x" });
    expect(res.status).toBe(401);
    expect(withRLS).not.toHaveBeenCalled();
  });

  it("400 sin note en non_compliant", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    const res = await post({ projectId: "11111111-1111-4111-8111-111111111111", controlCode: "A.5.1", status: "non_compliant" });
    expect(res.status).toBe(400);
  });

  it("400 controlCode inexistente", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    const res = await post({ projectId: "11111111-1111-4111-8111-111111111111", controlCode: "A.8.99", status: "compliant" });
    expect(res.status).toBe(400);
  });

  it("403 no admin", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    withRLS.mockImplementation(async (_id: string, cb: (tx: unknown) => Promise<Response>) =>
      cb(makeTx([() => Promise.resolve([{ role: "user" }])], []))
    );
    const res = await post({ projectId: "11111111-1111-4111-8111-111111111111", controlCode: "A.5.1", status: "compliant" });
    expect(res.status).toBe(403);
  });

  it("404 si el proyecto no es del usuario", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    withRLS.mockImplementation(async (_id: string, cb: (tx: unknown) => Promise<Response>) =>
      cb(makeTx([() => Promise.resolve([{ role: "admin" }]), () => Promise.resolve([])], []))
    );
    const res = await post({ projectId: "11111111-1111-4111-8111-111111111111", controlCode: "A.5.1", status: "compliant" });
    expect(res.status).toBe(404);
  });

  it("200 happy path", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    withRLS.mockImplementation(async (_id: string, cb: (tx: unknown) => Promise<Response>) =>
      cb(
        makeTx(
          [() => Promise.resolve([{ role: "admin" }]), () => Promise.resolve([{ id: "11111111-1111-4111-8111-111111111111" }])],
          [{ id: "att1", status: "compliant" }]
        )
      )
    );
    const res = await post({ projectId: "11111111-1111-4111-8111-111111111111", controlCode: "A.5.1", status: "compliant" });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.attestation).toEqual({ id: "att1", status: "compliant" });
  });
});
