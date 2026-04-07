import { HttpApiSchema } from '@effect/platform';
import { Model } from '@effect/sql';
import { Schema } from 'effect';

import { authorshipModelFields, EntityIdSchema } from '@opengov/bedrock';

import { BudgetIdSchema } from './budget';
import { CoaAccountIdSchema } from './coa-account';
import { CoaSegmentCodeIdSchema } from './coa-segment-code';
import { DepartmentIdSchema } from './department';

export const LineItemStatus = {
  Draft: 'Draft',
  Submitted: 'Submitted',
  Approved: 'Approved',
  Rejected: 'Rejected',
} as const;
export const LineItemStatusSchema = Schema.Literal(
  ...Object.values(LineItemStatus),
);
export type LineItemStatus = typeof LineItemStatusSchema.Type;

export const PriorityLevel = {
  Critical: 'Critical',
  High: 'High',
  Medium: 'Medium',
  Low: 'Low',
} as const;
export const PriorityLevelSchema = Schema.Literal(
  ...Object.values(PriorityLevel),
);
export type PriorityLevel = typeof PriorityLevelSchema.Type;

export const LineItemIdSchema = Schema.UUID.pipe(Schema.brand('LineItemId'));
export type LineItemId = typeof LineItemIdSchema.Type;

export class LineItemModel extends Model.Class<LineItemModel>('LineItemModel')({
  id: Model.Generated(LineItemIdSchema),
  entityId: Model.GeneratedByApp(EntityIdSchema),
  budgetId: BudgetIdSchema,
  departmentId: DepartmentIdSchema,
  fundSegmentCodeId: CoaSegmentCodeIdSchema,
  coaAccountId: CoaAccountIdSchema,
  accountSegmentFormatted: Schema.String,
  description: Schema.Trim.pipe(Schema.nonEmptyString()),
  amount: Schema.NumberFromString,
  priorYearActual: Schema.NullOr(Schema.NumberFromString),
  priorYearBudget: Schema.NullOr(Schema.NumberFromString),
  justification: Schema.NullOr(Schema.String),
  priority: Schema.NullOr(PriorityLevelSchema),
  status: LineItemStatusSchema,
  ...authorshipModelFields,
}) {}

export class LineItemNotFoundError extends Schema.TaggedError<LineItemNotFoundError>()(
  'LineItemNotFoundError',
  {
    id: LineItemIdSchema,
  },
  HttpApiSchema.annotations({
    status: 404,
    description: 'Line item not found',
  }),
) {}

