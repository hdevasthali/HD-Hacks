import { Model } from '@effect/sql';
import { Schema } from 'effect';

import { authorshipModelFields, EntityIdSchema } from '@opengov/bedrock';

export const DataFormat = {
  Alphanumeric: 'Alphanumeric',
  Numeric: 'Numeric',
  Text: 'Text',
} as const;
export const DataFormatSchema = Schema.Literal(...Object.values(DataFormat));
export type DataFormat = typeof DataFormatSchema.Type;

export const CoaSegmentIdSchema = Schema.UUID.pipe(
  Schema.brand('CoaSegmentId'),
);
export type CoaSegmentId = typeof CoaSegmentIdSchema.Type;

export class CoaSegmentModel extends Model.Class<CoaSegmentModel>(
  'CoaSegmentModel',
)({
  id: Model.Generated(CoaSegmentIdSchema),
  entityId: Model.GeneratedByApp(EntityIdSchema),
  displayName: Schema.Trim.pipe(Schema.nonEmptyString()),
  shortLabel: Schema.Trim.pipe(Schema.nonEmptyString()),
  order: Schema.Int,
  separator: Schema.String,
  dataFormat: DataFormatSchema,
  maxLength: Schema.Int,
  mandatoryForCoa: Schema.Boolean,
  active: Schema.Boolean,
  ...authorshipModelFields,
}) {}
