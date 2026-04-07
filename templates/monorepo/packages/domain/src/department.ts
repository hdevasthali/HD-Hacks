import { HttpApiSchema } from '@effect/platform';
import { Model } from '@effect/sql';
import { Schema } from 'effect';

import { authorshipModelFields, EntityIdSchema } from '@opengov/bedrock';

export const DepartmentIdSchema = Schema.UUID.pipe(
  Schema.brand('DepartmentId'),
);
export type DepartmentId = typeof DepartmentIdSchema.Type;

export class DepartmentModel extends Model.Class<DepartmentModel>(
  'DepartmentModel',
)({
  id: Model.Generated(DepartmentIdSchema),
  entityId: Model.GeneratedByApp(EntityIdSchema),
  code: Schema.Trim.pipe(Schema.nonEmptyString()),
  name: Schema.Trim.pipe(Schema.nonEmptyString()),
  parentDepartmentId: Schema.NullOr(DepartmentIdSchema),
  ...authorshipModelFields,
}) {}

export class DepartmentNotFoundError extends Schema.TaggedError<DepartmentNotFoundError>()(
  'DepartmentNotFoundError',
  {
    id: DepartmentIdSchema,
  },
  HttpApiSchema.annotations({
    status: 404,
    description: 'Department not found',
  }),
) {}
