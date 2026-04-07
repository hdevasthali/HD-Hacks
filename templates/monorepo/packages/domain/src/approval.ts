import { HttpApiSchema } from '@effect/platform';
import { Model } from '@effect/sql';
import { Schema } from 'effect';

import { authorshipModelFields, EntityIdSchema, PlatformUserIdSchema } from '@opengov/bedrock';

import { BudgetIdSchema } from './budget';
import { LineItemIdSchema } from './line-item';

export const ApprovalLevel = {
  Department: 'Department',
  Finance: 'Finance',
  Executive: 'Executive',
} as const;
export const ApprovalLevelSchema = Schema.Literal(
  ...Object.values(ApprovalLevel),
);
export type ApprovalLevel = typeof ApprovalLevelSchema.Type;

export const ApprovalStatus = {
  Pending: 'Pending',
  Approved: 'Approved',
  Rejected: 'Rejected',
  Returned: 'Returned',
} as const;
export const ApprovalStatusSchema = Schema.Literal(
  ...Object.values(ApprovalStatus),
);
export type ApprovalStatus = typeof ApprovalStatusSchema.Type;

export const ApprovalIdSchema = Schema.UUID.pipe(Schema.brand('ApprovalId'));
export type ApprovalId = typeof ApprovalIdSchema.Type;

export class ApprovalModel extends Model.Class<ApprovalModel>('ApprovalModel')({
  id: Model.Generated(ApprovalIdSchema),
  entityId: Model.GeneratedByApp(EntityIdSchema),
  budgetId: BudgetIdSchema,
  lineItemId: Schema.NullOr(LineItemIdSchema),
  approverId: PlatformUserIdSchema,
  level: ApprovalLevelSchema,
  status: ApprovalStatusSchema,
  comments: Schema.NullOr(Schema.String),
  decidedAt: Schema.NullOr(Schema.DateTimeUtc),
  ...authorshipModelFields,
}) {}

export class ApprovalNotFoundError extends Schema.TaggedError<ApprovalNotFoundError>()(
  'ApprovalNotFoundError',
  {
    id: ApprovalIdSchema,
  },
  HttpApiSchema.annotations({
    status: 404,
    description: 'Approval not found',
  }),
) {}

