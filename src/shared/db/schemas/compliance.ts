import { index, pgEnum, pgTable, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";
import { projects, users } from "./index";

export const complianceAttestationStatusEnum = pgEnum("compliance_attestation_status", [
  "compliant",
  "non_compliant",
  "not_applicable",
]);

export const complianceAttestations = pgTable(
  "compliance_attestations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    frameworkId: text("framework_id").notNull().default("iso27001-annex-a"),
    controlCode: text("control_code").notNull(),
    status: complianceAttestationStatusEnum("status").notNull(),
    note: text("note"),
    evidenceUrl: text("evidence_url"),
    assertedBy: uuid("asserted_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    unique("compliance_attestations_project_framework_control_unique").on(
      t.projectId,
      t.frameworkId,
      t.controlCode
    ),
    index("idx_compliance_attestation_project").on(t.projectId),
  ]
);
