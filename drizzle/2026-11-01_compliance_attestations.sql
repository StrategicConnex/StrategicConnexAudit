-- FEATURE: compliance_attestations — ISO 27001 compliance dashboard (MVP)
--> statement-breakpoint
CREATE TYPE "compliance_attestation_status" AS ENUM ('compliant', 'non_compliant', 'not_applicable');
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "compliance_attestations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"framework_id" text DEFAULT 'iso27001-annex-a' NOT NULL,
	"control_code" text NOT NULL,
	"status" "compliance_attestation_status" NOT NULL,
	"note" text,
	"evidence_url" text,
	"asserted_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
	ALTER TABLE "compliance_attestations" ADD CONSTRAINT "compliance_attestations_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;
--> statement-breakpoint
DO $$ BEGIN
	ALTER TABLE "compliance_attestations" ADD CONSTRAINT "compliance_attestations_asserted_by_users_id_fk" FOREIGN KEY ("asserted_by") REFERENCES "public"."users"("id") ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN null; END $$;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "compliance_attestations_project_framework_control_unique" ON "compliance_attestations" ("project_id","framework_id","control_code");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_compliance_attestation_project" ON "compliance_attestations" ("project_id");
--> statement-breakpoint
ALTER TABLE "compliance_attestations" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
GRANT USAGE ON SCHEMA public TO authenticated, anon, service_role;
--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "compliance_attestations" TO authenticated, service_role;
--> statement-breakpoint
REVOKE DELETE, TRIGGER, REFERENCES ON public.compliance_attestations FROM authenticated;
--> statement-breakpoint
DROP POLICY IF EXISTS "compliance_attestations_select_owner" ON "compliance_attestations";
CREATE POLICY "compliance_attestations_select_owner" ON "compliance_attestations" FOR SELECT TO authenticated USING (public.user_has_project_access(project_id));
--> statement-breakpoint
DROP POLICY IF EXISTS "compliance_attestations_insert_owner" ON "compliance_attestations";
CREATE POLICY "compliance_attestations_insert_owner" ON "compliance_attestations" FOR INSERT TO authenticated WITH CHECK (public.user_has_project_access(project_id));
--> statement-breakpoint
DROP POLICY IF EXISTS "compliance_attestations_update_owner" ON "compliance_attestations";
CREATE POLICY "compliance_attestations_update_owner" ON "compliance_attestations" FOR UPDATE TO authenticated USING (public.user_has_project_access(project_id)) WITH CHECK (public.user_has_project_access(project_id));
--> statement-breakpoint
DROP POLICY IF EXISTS "compliance_attestations_delete_owner" ON "compliance_attestations";
CREATE POLICY "compliance_attestations_delete_owner" ON "compliance_attestations" FOR DELETE TO authenticated USING (public.user_has_project_access(project_id));
