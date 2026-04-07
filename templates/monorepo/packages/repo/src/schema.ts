import {
  boolean,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

import { authorshipColumns, entityColumns, pgTenantIsolationPolicy } from '@opengov/bedrock/server';
import {
  ApprovalLevel,
  ApprovalStatus,
  BudgetStatus,
  BudgetType,
  DataFormat,
  GlPeriodStatus,
  JournalEntryStatus,
  LineItemStatus,
  ObjectCodeType,
  PeriodType,
  PositionStatus,
  PriorityLevel,
} from '@opengov/template-monorepo-domain';

// --- Enums ---

export const budgetStatusEnum = pgEnum('budget_status', BudgetStatus);
export const budgetTypeEnum = pgEnum('budget_type', BudgetType);
export const dataFormatEnum = pgEnum('data_format', DataFormat);
export const objectCodeTypeEnum = pgEnum('object_code_type', ObjectCodeType);
export const periodTypeEnum = pgEnum('period_type', PeriodType);
export const glPeriodStatusEnum = pgEnum('gl_period_status', GlPeriodStatus);
export const lineItemStatusEnum = pgEnum('line_item_status', LineItemStatus);
export const priorityLevelEnum = pgEnum('priority_level', PriorityLevel);
export const approvalLevelEnum = pgEnum('approval_level', ApprovalLevel);
export const approvalStatusEnum = pgEnum('approval_status', ApprovalStatus);
export const positionStatusEnum = pgEnum('position_status', PositionStatus);
export const journalEntryStatusEnum = pgEnum('journal_entry_status', JournalEntryStatus);

// --- Entity table ---

export const entity = pgTable('entities', {
  ...entityColumns,
  ...authorshipColumns,
});

// --- Departments ---

export const departments = pgTable(
  'departments',
  {
    id: uuid().primaryKey().notNull().defaultRandom(),
    entityId: uuid('entity_id').notNull(),
    code: text('code').notNull(),
    name: text('name').notNull(),
    parentDepartmentId: uuid('parent_department_id'),
    ...authorshipColumns,
  },
  () => [pgTenantIsolationPolicy],
);
departments.enableRLS();

// --- COA Segments ---

export const coaSegments = pgTable(
  'coa_segments',
  {
    id: uuid().primaryKey().notNull().defaultRandom(),
    entityId: uuid('entity_id').notNull(),
    displayName: text('display_name').notNull(),
    shortLabel: text('short_label').notNull(),
    order: integer('order').notNull(),
    separator: text('separator').notNull(),
    dataFormat: dataFormatEnum('data_format').notNull(),
    maxLength: integer('max_length').notNull(),
    mandatoryForCoa: boolean('mandatory_for_coa').notNull().default(true),
    active: boolean('active').notNull().default(true),
    ...authorshipColumns,
  },
  () => [pgTenantIsolationPolicy],
);
coaSegments.enableRLS();

// --- COA Segment Codes ---

export const coaSegmentCodes = pgTable(
  'coa_segment_codes',
  {
    id: uuid().primaryKey().notNull().defaultRandom(),
    entityId: uuid('entity_id').notNull(),
    segmentId: uuid('segment_id').notNull().references(() => coaSegments.id),
    segmentCode: text('segment_code').notNull(),
    objectCodeType: objectCodeTypeEnum('object_code_type'),
    description: text('description'),
    active: boolean('active').notNull().default(true),
    ...authorshipColumns,
  },
  () => [pgTenantIsolationPolicy],
);
coaSegmentCodes.enableRLS();

// --- COA Accounts ---

export const coaAccounts = pgTable(
  'coa_accounts',
  {
    id: uuid().primaryKey().notNull().defaultRandom(),
    entityId: uuid('entity_id').notNull(),
    accountUuid: uuid('account_uuid').notNull(),
    accountSegmentFormatted: text('account_segment_formatted').notNull(),
    accountSegmentCompressed: text('account_segment_compressed').notNull(),
    fundCodeId: uuid('fund_code_id').references(() => coaSegmentCodes.id),
    objectCodeId: uuid('object_code_id').references(() => coaSegmentCodes.id),
    orgUnitId: uuid('org_unit_id').references(() => coaSegmentCodes.id),
    description: text('description'),
    active: boolean('active').notNull().default(true),
    ...authorshipColumns,
  },
  () => [pgTenantIsolationPolicy],
);
coaAccounts.enableRLS();

// --- COA Account Segments (join table) ---

export const coaAccountSegments = pgTable(
  'coa_account_segments',
  {
    id: uuid().primaryKey().notNull().defaultRandom(),
    entityId: uuid('entity_id').notNull(),
    accountId: uuid('account_id').notNull().references(() => coaAccounts.id),
    segmentCodeId: uuid('segment_code_id').notNull().references(() => coaSegmentCodes.id),
    ...authorshipColumns,
  },
  () => [pgTenantIsolationPolicy],
);
coaAccountSegments.enableRLS();

// --- Fiscal Years ---

export const fiscalYears = pgTable(
  'fiscal_years',
  {
    id: uuid().primaryKey().notNull().defaultRandom(),
    entityId: uuid('entity_id').notNull(),
    year: integer('year').notNull(),
    isClosed: boolean('is_closed').notNull().default(false),
    ...authorshipColumns,
  },
  () => [pgTenantIsolationPolicy],
);
fiscalYears.enableRLS();

// --- Fiscal Periods ---

export const fiscalPeriods = pgTable(
  'fiscal_periods',
  {
    id: uuid().primaryKey().notNull().defaultRandom(),
    entityId: uuid('entity_id').notNull(),
    fiscalYearId: uuid('fiscal_year_id').notNull().references(() => fiscalYears.id),
    periodName: text('period_name').notNull(),
    periodType: periodTypeEnum('period_type').notNull(),
    startDate: timestamp('start_date', { withTimezone: true, mode: 'string' }).notNull(),
    endDate: timestamp('end_date', { withTimezone: true, mode: 'string' }).notNull(),
    glStatus: glPeriodStatusEnum('gl_status').notNull(),
    ...authorshipColumns,
  },
  () => [pgTenantIsolationPolicy],
);
fiscalPeriods.enableRLS();

// --- Budgets ---

export const budgets = pgTable(
  'budgets',
  {
    id: uuid().primaryKey().notNull().defaultRandom(),
    entityId: uuid('entity_id').notNull(),
    fiscalYear: integer('fiscal_year').notNull(),
    name: text('name').notNull(),
    status: budgetStatusEnum('status').notNull(),
    budgetType: budgetTypeEnum('budget_type').notNull(),
    description: text('description'),
    templateBudgetId: uuid('template_budget_id'),
    ...authorshipColumns,
  },
  () => [pgTenantIsolationPolicy],
);
budgets.enableRLS();

// --- Budget Line Items ---

export const budgetLineItems = pgTable(
  'budget_line_items',
  {
    id: uuid().primaryKey().notNull().defaultRandom(),
    entityId: uuid('entity_id').notNull(),
    budgetId: uuid('budget_id').notNull().references(() => budgets.id),
    departmentId: uuid('department_id').notNull().references(() => departments.id),
    fundSegmentCodeId: uuid('fund_segment_code_id').notNull().references(() => coaSegmentCodes.id),
    coaAccountId: uuid('coa_account_id').notNull().references(() => coaAccounts.id),
    accountSegmentFormatted: text('account_segment_formatted').notNull(),
    description: text('description').notNull(),
    amount: numeric('amount', { precision: 15, scale: 2 }).notNull(),
    priorYearActual: numeric('prior_year_actual', { precision: 15, scale: 2 }),
    priorYearBudget: numeric('prior_year_budget', { precision: 15, scale: 2 }),
    justification: text('justification'),
    priority: priorityLevelEnum('priority'),
    status: lineItemStatusEnum('status').notNull(),
    ...authorshipColumns,
  },
  () => [pgTenantIsolationPolicy],
);
budgetLineItems.enableRLS();

// --- Budget Approvals ---

export const budgetApprovals = pgTable(
  'budget_approvals',
  {
    id: uuid().primaryKey().notNull().defaultRandom(),
    entityId: uuid('entity_id').notNull(),
    budgetId: uuid('budget_id').notNull().references(() => budgets.id),
    lineItemId: uuid('line_item_id').references(() => budgetLineItems.id),
    approverId: uuid('approver_id').notNull(),
    level: approvalLevelEnum('level').notNull(),
    status: approvalStatusEnum('status').notNull(),
    comments: text('comments'),
    decidedAt: timestamp('decided_at', { withTimezone: true, mode: 'string' }),
    ...authorshipColumns,
  },
  () => [pgTenantIsolationPolicy],
);
budgetApprovals.enableRLS();

// --- Budget Positions ---

export const budgetPositions = pgTable(
  'budget_positions',
  {
    id: uuid().primaryKey().notNull().defaultRandom(),
    entityId: uuid('entity_id').notNull(),
    budgetId: uuid('budget_id').notNull().references(() => budgets.id),
    departmentId: uuid('department_id').notNull().references(() => departments.id),
    positionTitle: text('position_title').notNull(),
    positionCode: text('position_code').notNull(),
    salary: numeric('salary', { precision: 15, scale: 2 }).notNull(),
    benefits: numeric('benefits', { precision: 15, scale: 2 }).notNull(),
    fte: numeric('fte', { precision: 5, scale: 2 }).notNull(),
    status: positionStatusEnum('status').notNull(),
    ...authorshipColumns,
  },
  () => [pgTenantIsolationPolicy],
);
budgetPositions.enableRLS();

// --- GL Journal Entries ---

export const glJournalEntries = pgTable(
  'gl_journal_entries',
  {
    id: uuid().primaryKey().notNull().defaultRandom(),
    entityId: uuid('entity_id').notNull(),
    jeNumber: integer('je_number').notNull(),
    jeUuid: uuid('je_uuid').notNull(),
    jeDate: timestamp('je_date', { withTimezone: true, mode: 'string' }).notNull(),
    status: journalEntryStatusEnum('status').notNull(),
    jeSourceValue: text('je_source_value').notNull(),
    ledgerTypeValue: text('ledger_type_value').notNull(),
    transactionTypeValue: text('transaction_type_value').notNull(),
    shortDescription: text('short_description'),
    fiscalYearId: uuid('fiscal_year_id').notNull().references(() => fiscalYears.id),
    fiscalPeriodId: uuid('fiscal_period_id').notNull().references(() => fiscalPeriods.id),
    ...authorshipColumns,
  },
  () => [pgTenantIsolationPolicy],
);
glJournalEntries.enableRLS();

// --- GL Journal Entry Lines ---

export const glJournalEntryLines = pgTable(
  'gl_journal_entry_lines',
  {
    id: uuid().primaryKey().notNull().defaultRandom(),
    entityId: uuid('entity_id').notNull(),
    jeControlId: uuid('je_control_id').notNull().references(() => glJournalEntries.id),
    coaAccountId: uuid('coa_account_id').notNull().references(() => coaAccounts.id),
    jeLineNumber: integer('je_line_number').notNull(),
    debitAmount: numeric('debit_amount', { precision: 15, scale: 2 }).notNull(),
    creditAmount: numeric('credit_amount', { precision: 15, scale: 2 }).notNull(),
    shortDescription: text('short_description'),
    budgetId: uuid('budget_id').references(() => budgets.id),
    budgetLineItemId: uuid('budget_line_item_id').references(() => budgetLineItems.id),
    ...authorshipColumns,
  },
  () => [pgTenantIsolationPolicy],
);
glJournalEntryLines.enableRLS();

// --- GL Balances (Actuals) ---

export const glBalances = pgTable(
  'gl_balances',
  {
    id: uuid().primaryKey().notNull().defaultRandom(),
    entityId: uuid('entity_id').notNull(),
    coaAccountId: uuid('coa_account_id').notNull().references(() => coaAccounts.id),
    fiscalPeriodId: uuid('fiscal_period_id').notNull().references(() => fiscalPeriods.id),
    adoptedBudgetNet: numeric('adopted_budget_net', { precision: 15, scale: 2 }).notNull(),
    budgetAmendmentNet: numeric('budget_amendment_net', { precision: 15, scale: 2 }).notNull(),
    actualsNet: numeric('actuals_net', { precision: 15, scale: 2 }).notNull(),
    ytdAdoptedBudget: numeric('ytd_adopted_budget', { precision: 15, scale: 2 }).notNull(),
    ytdActuals: numeric('ytd_actuals', { precision: 15, scale: 2 }).notNull(),
    ...authorshipColumns,
  },
  () => [pgTenantIsolationPolicy],
);
glBalances.enableRLS();

// --- Line Item Comments ---

export const lineItemComments = pgTable(
  'line_item_comments',
  {
    id: uuid().primaryKey().notNull().defaultRandom(),
    entityId: uuid('entity_id').notNull(),
    lineItemId: uuid('line_item_id').notNull().references(() => budgetLineItems.id),
    userId: uuid('user_id').notNull(),
    comment: text('comment').notNull(),
    parentCommentId: uuid('parent_comment_id'),
    ...authorshipColumns,
  },
  () => [pgTenantIsolationPolicy],
);
lineItemComments.enableRLS();
