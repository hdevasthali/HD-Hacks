import { Model } from '@effect/sql';
import { Schema } from 'effect';

import { authorshipModelFields, EntityIdSchema } from '@opengov/bedrock';

import { CoaAccountIdSchema } from './coa-account';
import { FiscalPeriodIdSchema } from './fiscal-period';

export const ActualIdSchema = Schema.UUID.pipe(Schema.brand('ActualId'));
export type ActualId = typeof ActualIdSchema.Type;

export class ActualModel extends Model.Class<ActualModel>('ActualModel')({
  id: Model.Generated(ActualIdSchema),
  entityId: Model.GeneratedByApp(EntityIdSchema),
  coaAccountId: CoaAccountIdSchema,
  fiscalPeriodId: FiscalPeriodIdSchema,
  adoptedBudgetNet: Schema.NumberFromString,
  budgetAmendmentNet: Schema.NumberFromString,
  actualsNet: Schema.NumberFromString,
  ytdAdoptedBudget: Schema.NumberFromString,
  ytdActuals: Schema.NumberFromString,
  ...authorshipModelFields,
}) {}
