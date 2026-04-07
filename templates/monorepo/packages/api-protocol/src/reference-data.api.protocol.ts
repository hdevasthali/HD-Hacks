import { HttpApiEndpoint, HttpApiGroup, HttpApiError, OpenApi } from '@effect/platform';
import { Schema } from 'effect';

import { AuthMiddleware, EntityPathParamsSchema, InfrastructureError } from '@opengov/bedrock';
import {
  CoaAccountModel,
  DepartmentModel,
} from '@opengov/template-monorepo-domain';

export const ReferenceDataApi = HttpApiGroup.make('referenceData')
  .add(
    HttpApiEndpoint.get('listDepartments', '/departments')
      .setPath(EntityPathParamsSchema)
      .addSuccess(Schema.Array(DepartmentModel.json))
      .annotate(OpenApi.Summary, 'List Departments')
      .annotate(OpenApi.Description, 'Retrieve all departments')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.get('searchAccounts', '/accounts/search')
      .setPath(EntityPathParamsSchema)
      .addSuccess(Schema.Array(CoaAccountModel.json))
      .annotate(OpenApi.Summary, 'Search COA Accounts')
      .annotate(OpenApi.Description, 'Search chart of accounts by query string')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(InfrastructureError),
  )
  .middleware(AuthMiddleware)
  .prefix('/reference');
