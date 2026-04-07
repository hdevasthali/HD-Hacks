CREATE TYPE "public"."approval_level" AS ENUM('Department', 'Finance', 'Executive');--> statement-breakpoint
CREATE TYPE "public"."approval_status" AS ENUM('Pending', 'Approved', 'Rejected', 'Returned');--> statement-breakpoint
CREATE TYPE "public"."budget_status" AS ENUM('Draft', 'Submitted', 'UnderReview', 'Approved', 'Rejected');--> statement-breakpoint
CREATE TYPE "public"."budget_type" AS ENUM('Operating', 'Capital', 'Grant', 'Special');--> statement-breakpoint
CREATE TYPE "public"."data_format" AS ENUM('Alphanumeric', 'Numeric', 'Text');--> statement-breakpoint
CREATE TYPE "public"."gl_period_status" AS ENUM('Open', 'Closed', 'NotStarted', 'HardClosed');--> statement-breakpoint
CREATE TYPE "public"."journal_entry_status" AS ENUM('Draft', 'Posted', 'Posting', 'Error', 'Unposted', 'PendingApproval', 'Approved', 'Rejected');--> statement-breakpoint
CREATE TYPE "public"."line_item_status" AS ENUM('Draft', 'Submitted', 'Approved', 'Rejected');--> statement-breakpoint
CREATE TYPE "public"."object_code_type" AS ENUM('Assets', 'Liabilities', 'FundBalanceAndNetPosition', 'Revenues', 'Expenditures', 'NetAccount');--> statement-breakpoint
CREATE TYPE "public"."period_type" AS ENUM('Normal', 'Open', 'Adjustment', 'Close');--> statement-breakpoint
CREATE TYPE "public"."position_status" AS ENUM('Filled', 'Vacant', 'Frozen', 'NewRequest');--> statement-breakpoint
CREATE TYPE "public"."priority_level" AS ENUM('Critical', 'High', 'Medium', 'Low');--> statement-breakpoint
CREATE TABLE "budget_approvals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_id" uuid NOT NULL,
	"budget_id" uuid NOT NULL,
	"line_item_id" uuid,
	"approver_id" uuid NOT NULL,
	"level" "approval_level" NOT NULL,
	"status" "approval_status" NOT NULL,
	"comments" text,
	"decided_at" timestamp with time zone,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "budget_approvals" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "budget_line_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_id" uuid NOT NULL,
	"budget_id" uuid NOT NULL,
	"department_id" uuid NOT NULL,
	"fund_segment_code_id" uuid NOT NULL,
	"coa_account_id" uuid NOT NULL,
	"account_segment_formatted" text NOT NULL,
	"description" text NOT NULL,
	"amount" numeric(15, 2) NOT NULL,
	"prior_year_actual" numeric(15, 2),
	"prior_year_budget" numeric(15, 2),
	"justification" text,
	"priority" "priority_level",
	"status" "line_item_status" NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "budget_line_items" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "budget_positions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_id" uuid NOT NULL,
	"budget_id" uuid NOT NULL,
	"department_id" uuid NOT NULL,
	"position_title" text NOT NULL,
	"position_code" text NOT NULL,
	"salary" numeric(15, 2) NOT NULL,
	"benefits" numeric(15, 2) NOT NULL,
	"fte" numeric(5, 2) NOT NULL,
	"status" "position_status" NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "budget_positions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "budgets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_id" uuid NOT NULL,
	"fiscal_year" integer NOT NULL,
	"name" text NOT NULL,
	"status" "budget_status" NOT NULL,
	"budget_type" "budget_type" NOT NULL,
	"description" text,
	"template_budget_id" uuid,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "budgets" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "coa_account_segments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_id" uuid NOT NULL,
	"account_id" uuid NOT NULL,
	"segment_code_id" uuid NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "coa_account_segments" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "coa_accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_id" uuid NOT NULL,
	"account_uuid" uuid NOT NULL,
	"account_segment_formatted" text NOT NULL,
	"account_segment_compressed" text NOT NULL,
	"fund_code_id" uuid,
	"object_code_id" uuid,
	"org_unit_id" uuid,
	"description" text,
	"active" boolean DEFAULT true NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "coa_accounts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "coa_segment_codes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_id" uuid NOT NULL,
	"segment_id" uuid NOT NULL,
	"segment_code" text NOT NULL,
	"object_code_type" "object_code_type",
	"description" text,
	"active" boolean DEFAULT true NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "coa_segment_codes" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "coa_segments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_id" uuid NOT NULL,
	"display_name" text NOT NULL,
	"short_label" text NOT NULL,
	"order" integer NOT NULL,
	"separator" text NOT NULL,
	"data_format" "data_format" NOT NULL,
	"max_length" integer NOT NULL,
	"mandatory_for_coa" boolean DEFAULT true NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "coa_segments" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "departments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_id" uuid NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"parent_department_id" uuid,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "departments" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "entities" (
	"id" uuid PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"disabled" boolean DEFAULT false NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "fiscal_periods" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_id" uuid NOT NULL,
	"fiscal_year_id" uuid NOT NULL,
	"period_name" text NOT NULL,
	"period_type" "period_type" NOT NULL,
	"start_date" timestamp with time zone NOT NULL,
	"end_date" timestamp with time zone NOT NULL,
	"gl_status" "gl_period_status" NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "fiscal_periods" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "fiscal_years" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_id" uuid NOT NULL,
	"year" integer NOT NULL,
	"is_closed" boolean DEFAULT false NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "fiscal_years" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "gl_balances" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_id" uuid NOT NULL,
	"coa_account_id" uuid NOT NULL,
	"fiscal_period_id" uuid NOT NULL,
	"adopted_budget_net" numeric(15, 2) NOT NULL,
	"budget_amendment_net" numeric(15, 2) NOT NULL,
	"actuals_net" numeric(15, 2) NOT NULL,
	"ytd_adopted_budget" numeric(15, 2) NOT NULL,
	"ytd_actuals" numeric(15, 2) NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "gl_balances" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "gl_journal_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_id" uuid NOT NULL,
	"je_number" integer NOT NULL,
	"je_uuid" uuid NOT NULL,
	"je_date" timestamp with time zone NOT NULL,
	"status" "journal_entry_status" NOT NULL,
	"je_source_value" text NOT NULL,
	"ledger_type_value" text NOT NULL,
	"transaction_type_value" text NOT NULL,
	"short_description" text,
	"fiscal_year_id" uuid NOT NULL,
	"fiscal_period_id" uuid NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "gl_journal_entries" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "gl_journal_entry_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_id" uuid NOT NULL,
	"je_control_id" uuid NOT NULL,
	"coa_account_id" uuid NOT NULL,
	"je_line_number" integer NOT NULL,
	"debit_amount" numeric(15, 2) NOT NULL,
	"credit_amount" numeric(15, 2) NOT NULL,
	"short_description" text,
	"budget_id" uuid,
	"budget_line_item_id" uuid,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "gl_journal_entry_lines" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "line_item_comments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_id" uuid NOT NULL,
	"line_item_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"comment" text NOT NULL,
	"parent_comment_id" uuid,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "line_item_comments" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "budget_approvals" ADD CONSTRAINT "budget_approvals_budget_id_budgets_id_fk" FOREIGN KEY ("budget_id") REFERENCES "public"."budgets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "budget_approvals" ADD CONSTRAINT "budget_approvals_line_item_id_budget_line_items_id_fk" FOREIGN KEY ("line_item_id") REFERENCES "public"."budget_line_items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "budget_line_items" ADD CONSTRAINT "budget_line_items_budget_id_budgets_id_fk" FOREIGN KEY ("budget_id") REFERENCES "public"."budgets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "budget_line_items" ADD CONSTRAINT "budget_line_items_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "budget_line_items" ADD CONSTRAINT "budget_line_items_fund_segment_code_id_coa_segment_codes_id_fk" FOREIGN KEY ("fund_segment_code_id") REFERENCES "public"."coa_segment_codes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "budget_line_items" ADD CONSTRAINT "budget_line_items_coa_account_id_coa_accounts_id_fk" FOREIGN KEY ("coa_account_id") REFERENCES "public"."coa_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "budget_positions" ADD CONSTRAINT "budget_positions_budget_id_budgets_id_fk" FOREIGN KEY ("budget_id") REFERENCES "public"."budgets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "budget_positions" ADD CONSTRAINT "budget_positions_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "coa_account_segments" ADD CONSTRAINT "coa_account_segments_account_id_coa_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."coa_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "coa_account_segments" ADD CONSTRAINT "coa_account_segments_segment_code_id_coa_segment_codes_id_fk" FOREIGN KEY ("segment_code_id") REFERENCES "public"."coa_segment_codes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "coa_accounts" ADD CONSTRAINT "coa_accounts_fund_code_id_coa_segment_codes_id_fk" FOREIGN KEY ("fund_code_id") REFERENCES "public"."coa_segment_codes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "coa_accounts" ADD CONSTRAINT "coa_accounts_object_code_id_coa_segment_codes_id_fk" FOREIGN KEY ("object_code_id") REFERENCES "public"."coa_segment_codes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "coa_accounts" ADD CONSTRAINT "coa_accounts_org_unit_id_coa_segment_codes_id_fk" FOREIGN KEY ("org_unit_id") REFERENCES "public"."coa_segment_codes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "coa_segment_codes" ADD CONSTRAINT "coa_segment_codes_segment_id_coa_segments_id_fk" FOREIGN KEY ("segment_id") REFERENCES "public"."coa_segments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fiscal_periods" ADD CONSTRAINT "fiscal_periods_fiscal_year_id_fiscal_years_id_fk" FOREIGN KEY ("fiscal_year_id") REFERENCES "public"."fiscal_years"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gl_balances" ADD CONSTRAINT "gl_balances_coa_account_id_coa_accounts_id_fk" FOREIGN KEY ("coa_account_id") REFERENCES "public"."coa_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gl_balances" ADD CONSTRAINT "gl_balances_fiscal_period_id_fiscal_periods_id_fk" FOREIGN KEY ("fiscal_period_id") REFERENCES "public"."fiscal_periods"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gl_journal_entries" ADD CONSTRAINT "gl_journal_entries_fiscal_year_id_fiscal_years_id_fk" FOREIGN KEY ("fiscal_year_id") REFERENCES "public"."fiscal_years"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gl_journal_entries" ADD CONSTRAINT "gl_journal_entries_fiscal_period_id_fiscal_periods_id_fk" FOREIGN KEY ("fiscal_period_id") REFERENCES "public"."fiscal_periods"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gl_journal_entry_lines" ADD CONSTRAINT "gl_journal_entry_lines_je_control_id_gl_journal_entries_id_fk" FOREIGN KEY ("je_control_id") REFERENCES "public"."gl_journal_entries"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gl_journal_entry_lines" ADD CONSTRAINT "gl_journal_entry_lines_coa_account_id_coa_accounts_id_fk" FOREIGN KEY ("coa_account_id") REFERENCES "public"."coa_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gl_journal_entry_lines" ADD CONSTRAINT "gl_journal_entry_lines_budget_id_budgets_id_fk" FOREIGN KEY ("budget_id") REFERENCES "public"."budgets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gl_journal_entry_lines" ADD CONSTRAINT "gl_journal_entry_lines_budget_line_item_id_budget_line_items_id_fk" FOREIGN KEY ("budget_line_item_id") REFERENCES "public"."budget_line_items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "line_item_comments" ADD CONSTRAINT "line_item_comments_line_item_id_budget_line_items_id_fk" FOREIGN KEY ("line_item_id") REFERENCES "public"."budget_line_items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "budget_approvals" AS PERMISSIVE FOR ALL TO public USING (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
) WITH CHECK (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
);--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "budget_line_items" AS PERMISSIVE FOR ALL TO public USING (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
) WITH CHECK (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
);--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "budget_positions" AS PERMISSIVE FOR ALL TO public USING (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
) WITH CHECK (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
);--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "budgets" AS PERMISSIVE FOR ALL TO public USING (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
) WITH CHECK (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
);--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "coa_account_segments" AS PERMISSIVE FOR ALL TO public USING (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
) WITH CHECK (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
);--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "coa_accounts" AS PERMISSIVE FOR ALL TO public USING (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
) WITH CHECK (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
);--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "coa_segment_codes" AS PERMISSIVE FOR ALL TO public USING (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
) WITH CHECK (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
);--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "coa_segments" AS PERMISSIVE FOR ALL TO public USING (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
) WITH CHECK (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
);--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "departments" AS PERMISSIVE FOR ALL TO public USING (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
) WITH CHECK (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
);--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "fiscal_periods" AS PERMISSIVE FOR ALL TO public USING (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
) WITH CHECK (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
);--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "fiscal_years" AS PERMISSIVE FOR ALL TO public USING (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
) WITH CHECK (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
);--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "gl_balances" AS PERMISSIVE FOR ALL TO public USING (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
) WITH CHECK (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
);--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "gl_journal_entries" AS PERMISSIVE FOR ALL TO public USING (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
) WITH CHECK (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
);--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "gl_journal_entry_lines" AS PERMISSIVE FOR ALL TO public USING (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
) WITH CHECK (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
);--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "line_item_comments" AS PERMISSIVE FOR ALL TO public USING (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
) WITH CHECK (
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
);