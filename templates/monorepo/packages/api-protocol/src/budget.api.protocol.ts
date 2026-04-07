import { HttpApiEndpoint, HttpApiGroup, HttpApiError, OpenApi } from '@effect/platform';
import { Schema } from 'effect';

import { AuthMiddleware, EntityPathParamsSchema, InfrastructureError } from '@opengov/bedrock';
import { BudgetIdSchema, BudgetModel, BudgetNotFoundError } from '@opengov/template-monorepo-domain';

const BudgetPathParamsSchema = EntityPathParamsSchema.pipe(
  Schema.extend(Schema.Struct({ id: BudgetIdSchema })),
);

const BudgetFiscalYearPathParamsSchema = EntityPathParamsSchema.pipe(
  Schema.extend(Schema.Struct({ fiscalYear: Schema.NumberFromString })),
);

export const BudgetApi = HttpApiGroup.make('budget')
  .add(
    HttpApiEndpoint.get('findMany', '/')
      .setPath(EntityPathParamsSchema)
      .addSuccess(Schema.Array(BudgetModel.json))
      .annotate(OpenApi.Summary, 'List Budgets')
      .annotate(OpenApi.Description, 'Retrieve a list of budgets')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.get('findById', '/:id')
      .setPath(BudgetPathParamsSchema)
      .addSuccess(BudgetModel.json)
      .annotate(OpenApi.Summary, 'Find Budget by ID')
      .annotate(OpenApi.Description, 'Retrieve a budget by ID')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(BudgetNotFoundError)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.post('create', '/')
      .setPath(EntityPathParamsSchema)
      .setPayload(BudgetModel.jsonCreate)
      .addSuccess(BudgetModel.json)
      .annotate(OpenApi.Summary, 'Create Budget')
      .annotate(OpenApi.Description, 'Create a new budget')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.patch('update', '/:id')
      .setPath(BudgetPathParamsSchema)
      .setPayload(BudgetModel.jsonUpdate)
      .addSuccess(BudgetModel.json)
      .annotate(OpenApi.Summary, 'Update Budget')
      .annotate(OpenApi.Description, 'Update an existing budget')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(BudgetNotFoundError)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.del('delete', '/:id')
      .setPath(BudgetPathParamsSchema)
      .annotate(OpenApi.Summary, 'Delete Budget')
      .annotate(OpenApi.Description, 'Delete a budget by ID')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(BudgetNotFoundError)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.get('findByFiscalYear', '/fiscal-year/:fiscalYear')
      .setPath(BudgetFiscalYearPathParamsSchema)
      .addSuccess(Schema.Array(BudgetModel.json))
      .annotate(OpenApi.Summary, 'Find Budgets by Fiscal Year')
      .annotate(OpenApi.Description, 'Retrieve budgets for a given fiscal year')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(InfrastructureError),
  )
  .middleware(AuthMiddleware)
  .prefix('/budgets');
