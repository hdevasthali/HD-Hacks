import { Model } from '@effect/sql';
import { Schema } from 'effect';

import { authorshipModelFields, EntityIdSchema } from '@opengov/bedrock';

import { BudgetIdSchema } from './budget';
import { CoaAccountIdSchema } from './coa-account';
import { GlJournalEntryIdSchema } from './gl-entry';
import { LineItemIdSchema } from './line-item';

export const GlJournalEntryLineIdSchema = Schema.UUID.pipe(
  Schema.brand('GlJournalEntryLineId'),
);
export type GlJournalEntryLineId = typeof GlJournalEntryLineIdSchema.Type;

export class GlJournalEntryLineModel extends Model.Class<GlJournalEntryLineModel>(
  'GlJournalEntryLineModel',
)({
  id: Model.Generated(GlJournalEntryLineIdSchema),
  entityId: Model.GeneratedByApp(EntityIdSchema),
  jeControlId: GlJournalEntryIdSchema,
  coaAccountId: CoaAccountIdSchema,
  jeLineNumber: Schema.Int,
  debitAmount: Schema.NumberFromString,
  creditAmount: Schema.NumberFromString,
  shortDescription: Schema.NullOr(Schema.String),
  budgetId: Schema.NullOr(BudgetIdSchema),
  budgetLineItemId: Schema.NullOr(LineItemIdSchema),
  ...authorshipModelFields,
}) {}
