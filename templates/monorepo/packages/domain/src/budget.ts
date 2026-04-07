import { HttpApiSchema } from '@effect/platform';
import { Model } from '@effect/sql';
import { Schema } from 'effect';

import { authorshipModelFields, EntityIdSchema } from '@opengov/bedrock';


export const BudgetStatus = {
  Draft: 'Draft',
  Submitted: 'Submitted',
  UnderReview: 'UnderReview',
  Approved: 'Approved',
  Rejected: 'Rejected',
} as const;
export const BudgetStatusSchema = Schema.Literal(
  ...Object.values(BudgetStatus),
);
export type BudgetStatus = typeof BudgetStatusSchema.Type;

export const BudgetType = {
  Operating: 'Operating',
  Capital: 'Capital',
  Grant: 'Grant',
  Special: 'Special',
} as const;
export const BudgetTypeSchema = Schema.Literal(...Object.values(BudgetType));
export type BudgetType = typeof BudgetTypeSchema.Type;

export const BudgetIdSchema = Schema.UUID.pipe(Schema.brand('BudgetId'));
export type BudgetId = typeof BudgetIdSchema.Type;

export class BudgetModel extends Model.Class<BudgetModel>('BudgetModel')({
  id: Model.Generated(BudgetIdSchema),
  entityId: Model.GeneratedByApp(EntityIdSchema),
  fiscalYear: Schema.Int,
  name: Schema.Trim.pipe(Schema.nonEmptyString()),
  status: BudgetStatusSchema,
  budgetType: BudgetTypeSchema,
  description: Schema.NullOr(Schema.String),
  templateBudgetId: Schema.NullOr(BudgetIdSchema),
  ...authorshipModelFields,
}) {}

export class BudgetNotFoundError extends Schema.TaggedError<BudgetNotFoundError>()(
  'BudgetNotFoundError',
  {
    id: BudgetIdSchema,
  },
  HttpApiSchema.annotations({ status: 404, description: 'Budget not found' }),
) {}

