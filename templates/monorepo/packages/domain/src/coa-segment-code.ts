import { Model } from '@effect/sql';
import { Schema } from 'effect';

import { authorshipModelFields, EntityIdSchema } from '@opengov/bedrock';

import { CoaSegmentIdSchema } from './coa-segment';

export const ObjectCodeType = {
  Assets: 'Assets',
  Liabilities: 'Liabilities',
  FundBalanceAndNetPosition: 'FundBalanceAndNetPosition',
  Revenues: 'Revenues',
  Expenditures: 'Expenditures',
  NetAccount: 'NetAccount',
} as const;
export const ObjectCodeTypeSchema = Schema.Literal(
  ...Object.values(ObjectCodeType),
);
export type ObjectCodeType = typeof ObjectCodeTypeSchema.Type;

export const CoaSegmentCodeIdSchema = Schema.UUID.pipe(
  Schema.brand('CoaSegmentCodeId'),
);
export type CoaSegmentCodeId = typeof CoaSegmentCodeIdSchema.Type;

export class CoaSegmentCodeModel extends Model.Class<CoaSegmentCodeModel>(
  'CoaSegmentCodeModel',
)({
  id: Model.Generated(CoaSegmentCodeIdSchema),
  entityId: Model.GeneratedByApp(EntityIdSchema),
  segmentId: CoaSegmentIdSchema,
  segmentCode: Schema.Trim.pipe(Schema.nonEmptyString()),
  objectCodeType: Schema.NullOr(ObjectCodeTypeSchema),
  description: Schema.NullOr(Schema.String),
  active: Schema.Boolean,
  ...authorshipModelFields,
}) {}
