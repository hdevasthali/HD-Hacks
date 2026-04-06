ALTER TABLE "todos" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "todos" AS PERMISSIVE FOR ALL TO public USING (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
) WITH CHECK (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
);