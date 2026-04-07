import { Model } from '@effect/sql';
import { Schema } from 'effect';

import { authorshipModelFields, EntityIdSchema } from '@opengov/bedrock';

import { FiscalYearIdSchema } from './fiscal-year';

export const PeriodType = {
  Normal: 'Normal',
  Open: 'Open',
  Adjustment: 'Adjustment',
  Close: 'Close',
} as const;
export const PeriodTypeSchema = Schema.Literal(...Object.values(PeriodType));
export type PeriodType = typeof PeriodTypeSchema.Type;

export const GlPeriodStatus = {
  Open: 'Open',
  Closed: 'Closed',
  NotStarted: 'NotStarted',
  HardClosed: 'HardClosed',
} as const;
export const GlPeriodStatusSchema = Schema.Literal(
  ...Object.values(GlPeriodStatus),
);
export type GlPeriodStatus = typeof GlPeriodStatusSchema.Type;

export const FiscalPeriodIdSchema = Schema.UUID.pipe(
  Schema.brand('FiscalPeriodId'),
);
export type FiscalPeriodId = typeof FiscalPeriodIdSchema.Type;

export class FiscalPeriodModel extends Model.Class<FiscalPeriodModel>(
  'FiscalPeriodModel',
)({
  id: Model.Generated(FiscalPeriodIdSchema),
  entityId: Model.GeneratedByApp(EntityIdSchema),
  fiscalYearId: FiscalYearIdSchema,
  periodName: Schema.Trim.pipe(Schema.nonEmptyString()),
  periodType: PeriodTypeSchema,
  startDate: Schema.DateTimeUtc,
  endDate: Schema.DateTimeUtc,
  glStatus: GlPeriodStatusSchema,
  ...authorshipModelFields,
}) {}
