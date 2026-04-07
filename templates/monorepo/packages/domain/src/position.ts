import { HttpApiSchema } from '@effect/platform';
import { Model } from '@effect/sql';
import { Schema } from 'effect';

import { authorshipModelFields, EntityIdSchema } from '@opengov/bedrock';

import { BudgetIdSchema } from './budget';
import { DepartmentIdSchema } from './department';

export const PositionStatus = {
  Filled: 'Filled',
  Vacant: 'Vacant',
  Frozen: 'Frozen',
  NewRequest: 'NewRequest',
} as const;
export const PositionStatusSchema = Schema.Literal(
  ...Object.values(PositionStatus),
);
export type PositionStatus = typeof PositionStatusSchema.Type;

export const PositionIdSchema = Schema.UUID.pipe(Schema.brand('PositionId'));
export type PositionId = typeof PositionIdSchema.Type;

export class PositionModel extends Model.Class<PositionModel>('PositionModel')({
  id: Model.Generated(PositionIdSchema),
  entityId: Model.GeneratedByApp(EntityIdSchema),
  budgetId: BudgetIdSchema,
  departmentId: DepartmentIdSchema,
  positionTitle: Schema.Trim.pipe(Schema.nonEmptyString()),
  positionCode: Schema.Trim.pipe(Schema.nonEmptyString()),
  salary: Schema.NumberFromString,
  benefits: Schema.NumberFromString,
  fte: Schema.NumberFromString,
  status: PositionStatusSchema,
  ...authorshipModelFields,
}) {}

export class PositionNotFoundError extends Schema.TaggedError<PositionNotFoundError>()(
  'PositionNotFoundError',
  {
    id: PositionIdSchema,
  },
  HttpApiSchema.annotations({
    status: 404,
    description: 'Position not found',
  }),
) {}

