import { HttpApiEndpoint, HttpApiGroup, HttpApiError, OpenApi } from '@effect/platform';
import { Schema } from 'effect';

import { AuthMiddleware, EntityPathParamsSchema, InfrastructureError } from '@opengov/bedrock';
import {
  BudgetIdSchema,
  LineItemIdSchema,
  LineItemModel,
  LineItemNotFoundError,
} from '@opengov/template-monorepo-domain';

const LineItemPathParamsSchema = EntityPathParamsSchema.pipe(
  Schema.extend(Schema.Struct({ id: LineItemIdSchema })),
);

const LineItemBudgetPathParamsSchema = EntityPathParamsSchema.pipe(
  Schema.extend(Schema.Struct({ budgetId: BudgetIdSchema })),
);

export const LineItemApi = HttpApiGroup.make('lineItem')
  .add(
    HttpApiEndpoint.get('findByBudgetId', '/budget/:budgetId')
      .setPath(LineItemBudgetPathParamsSchema)
      .addSuccess(Schema.Array(LineItemModel.json))
      .annotate(OpenApi.Summary, 'Find Line Items by Budget')
      .annotate(OpenApi.Description, 'Retrieve line items for a budget')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.get('findById', '/:id')
      .setPath(LineItemPathParamsSchema)
      .addSuccess(LineItemModel.json)
      .annotate(OpenApi.Summary, 'Find Line Item by ID')
      .annotate(OpenApi.Description, 'Retrieve a line item by ID')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(LineItemNotFoundError)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.post('create', '/budget/:budgetId')
      .setPath(LineItemBudgetPathParamsSchema)
      .setPayload(LineItemModel.jsonCreate)
      .addSuccess(LineItemModel.json)
      .annotate(OpenApi.Summary, 'Create Line Item')
      .annotate(OpenApi.Description, 'Create a new line item for a budget')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.patch('update', '/:id')
      .setPath(LineItemPathParamsSchema)
      .setPayload(LineItemModel.jsonUpdate)
      .addSuccess(LineItemModel.json)
      .annotate(OpenApi.Summary, 'Update Line Item')
      .annotate(OpenApi.Description, 'Update an existing line item')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(LineItemNotFoundError)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.del('delete', '/:id')
      .setPath(LineItemPathParamsSchema)
      .annotate(OpenApi.Summary, 'Delete Line Item')
      .annotate(OpenApi.Description, 'Delete a line item by ID')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(LineItemNotFoundError)
      .addError(InfrastructureError),
  )
  .middleware(AuthMiddleware)
  .prefix('/line-items');
