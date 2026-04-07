import { HttpApiEndpoint, HttpApiGroup, HttpApiError, OpenApi } from '@effect/platform';
import { Schema } from 'effect';

import { AuthMiddleware, EntityPathParamsSchema, InfrastructureError } from '@opengov/bedrock';
import {
  BudgetIdSchema,
  PositionIdSchema,
  PositionModel,
  PositionNotFoundError,
} from '@opengov/template-monorepo-domain';

const PositionPathParamsSchema = EntityPathParamsSchema.pipe(
  Schema.extend(Schema.Struct({ id: PositionIdSchema })),
);

const PositionBudgetPathParamsSchema = EntityPathParamsSchema.pipe(
  Schema.extend(Schema.Struct({ budgetId: BudgetIdSchema })),
);

export const PositionApi = HttpApiGroup.make('position')
  .add(
    HttpApiEndpoint.get('findByBudgetId', '/budget/:budgetId')
      .setPath(PositionBudgetPathParamsSchema)
      .addSuccess(Schema.Array(PositionModel.json))
      .annotate(OpenApi.Summary, 'Find Positions by Budget')
      .annotate(OpenApi.Description, 'Retrieve positions for a budget')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.get('findById', '/:id')
      .setPath(PositionPathParamsSchema)
      .addSuccess(PositionModel.json)
      .annotate(OpenApi.Summary, 'Find Position by ID')
      .annotate(OpenApi.Description, 'Retrieve a position by ID')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(PositionNotFoundError)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.post('create', '/budget/:budgetId')
      .setPath(PositionBudgetPathParamsSchema)
      .setPayload(PositionModel.jsonCreate)
      .addSuccess(PositionModel.json)
      .annotate(OpenApi.Summary, 'Create Position')
      .annotate(OpenApi.Description, 'Create a new position for a budget')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.patch('update', '/:id')
      .setPath(PositionPathParamsSchema)
      .setPayload(PositionModel.jsonUpdate)
      .addSuccess(PositionModel.json)
      .annotate(OpenApi.Summary, 'Update Position')
      .annotate(OpenApi.Description, 'Update an existing position')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(PositionNotFoundError)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.del('delete', '/:id')
      .setPath(PositionPathParamsSchema)
      .annotate(OpenApi.Summary, 'Delete Position')
      .annotate(OpenApi.Description, 'Delete a position by ID')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(PositionNotFoundError)
      .addError(InfrastructureError),
  )
  .middleware(AuthMiddleware)
  .prefix('/positions');
