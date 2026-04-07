import { HttpApiSchema } from '@effect/platform';
import { Model } from '@effect/sql';
import { Schema } from 'effect';

import { authorshipModelFields, EntityIdSchema } from '@opengov/bedrock';

import { CoaSegmentCodeIdSchema } from './coa-segment-code';

export const CoaAccountIdSchema = Schema.UUID.pipe(
  Schema.brand('CoaAccountId'),
);
export type CoaAccountId = typeof CoaAccountIdSchema.Type;

export class CoaAccountModel extends Model.Class<CoaAccountModel>(
  'CoaAccountModel',
)({
  id: Model.Generated(CoaAccountIdSchema),
  entityId: Model.GeneratedByApp(EntityIdSchema),
  accountUuid: Schema.UUID,
  accountSegmentFormatted: Schema.String,
  accountSegmentCompressed: Schema.String,
  fundCodeId: Schema.NullOr(CoaSegmentCodeIdSchema),
  objectCodeId: Schema.NullOr(CoaSegmentCodeIdSchema),
  orgUnitId: Schema.NullOr(CoaSegmentCodeIdSchema),
  description: Schema.NullOr(Schema.String),
  active: Schema.Boolean,
  ...authorshipModelFields,
}) {}

export class CoaAccountNotFoundError extends Schema.TaggedError<CoaAccountNotFoundError>()(
  'CoaAccountNotFoundError',
  {
    id: CoaAccountIdSchema,
  },
  HttpApiSchema.annotations({
    status: 404,
    description: 'COA Account not found',
  }),
) {}
