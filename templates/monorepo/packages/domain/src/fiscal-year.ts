import { Model } from '@effect/sql';
import { Schema } from 'effect';

import { authorshipModelFields, EntityIdSchema } from '@opengov/bedrock';

export const FiscalYearIdSchema = Schema.UUID.pipe(
  Schema.brand('FiscalYearId'),
);
export type FiscalYearId = typeof FiscalYearIdSchema.Type;

export class FiscalYearModel extends Model.Class<FiscalYearModel>(
  'FiscalYearModel',
)({
  id: Model.Generated(FiscalYearIdSchema),
  entityId: Model.GeneratedByApp(EntityIdSchema),
  year: Schema.Int,
  isClosed: Schema.Boolean,
  ...authorshipModelFields,
}) {}
