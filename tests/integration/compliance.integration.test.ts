import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { eq } from "drizzle-orm";
import {
  seedIntegrationFixtures,
  cleanupIntegrationFixtures,
  withRLSIntegration,
  directDb,
  type IntegrationFixtures,
} from "./setup";
import { complianceAttestations } from "@/shared/db/schemas/compliance";
import { ISO27001_ANNEX_A } from "@/server/compliance/catalog/iso27001-annex-a";

let fixtures: IntegrationFixtures;

beforeEach(async () => {
  fixtures = await seedIntegrationFixtures();
  await directDb
    .delete(complianceAttestations)
    .where(eq(complianceAttestations.projectId, fixtures.userAProjectId));
});

afterEach(async () => {
  await cleanupIntegrationFixtures();
});

describe("compliance_attestations RLS", () => {
  it("el owner B no ve attestations del proyecto del owner A", async () => {
    await withRLSIntegration(fixtures.userAId, async (tx) => {
      await tx.insert(complianceAttestations).values({
        projectId: fixtures.userAProjectId,
        frameworkId: ISO27001_ANNEX_A.id,
        controlCode: "A.5.1",
        status: "compliant",
        note: "test fixture",
      });
    });

    const seen = await withRLSIntegration(fixtures.userBId, async (tx) =>
      tx.select({ id: complianceAttestations.id }).from(complianceAttestations)
    );
    expect(seen).toHaveLength(0);
  });

  it("el owner B no puede insertar en el proyecto del owner A", async () => {
    const inserted = await withRLSIntegration(fixtures.userBId, async (tx) =>
      tx
        .insert(complianceAttestations)
        .values({
          projectId: fixtures.userAProjectId,
          frameworkId: ISO27001_ANNEX_A.id,
          controlCode: "A.5.2",
          status: "compliant",
        })
        .returning({ id: complianceAttestations.id })
    ).catch(() => []);
    expect(inserted).toHaveLength(0);
  });

  it("upsert idempotente por (project, framework, control)", async () => {
    await withRLSIntegration(fixtures.userAId, async (tx) => {
      await tx
        .insert(complianceAttestations)
        .values({
          projectId: fixtures.userAProjectId,
          frameworkId: ISO27001_ANNEX_A.id,
          controlCode: "A.5.1",
          status: "compliant",
          note: "primera",
        });
      await tx
        .insert(complianceAttestations)
        .values({
          projectId: fixtures.userAProjectId,
          frameworkId: ISO27001_ANNEX_A.id,
          controlCode: "A.5.1",
          status: "compliant",
          note: "segunda",
        })
        .onConflictDoUpdate({
          target: [
            complianceAttestations.projectId,
            complianceAttestations.frameworkId,
            complianceAttestations.controlCode,
          ],
          set: { note: "segunda" },
        });
      const [row] = await tx
        .select({ note: complianceAttestations.note })
        .from(complianceAttestations)
        .where(eq(complianceAttestations.controlCode, "A.5.1"));
      expect(row?.note).toBe("segunda");
    });
  });
});
