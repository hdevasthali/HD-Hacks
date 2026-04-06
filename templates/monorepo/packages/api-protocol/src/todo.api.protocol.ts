import { HttpApiEndpoint, HttpApiGroup, HttpApiError, OpenApi } from '@effect/platform';
import { Schema } from 'effect';

import { AuthMiddleware, EntityPathParamsSchema, InfrastructureError } from '@opengov/bedrock';
import { TodoIdSchema, TodoModel, TodoNotFoundError } from '@opengov/template-monorepo-domain';

const TodoPathParamsSchema = EntityPathParamsSchema.pipe(
  Schema.extend(Schema.Struct({ id: TodoIdSchema })),
);

// Learning notes: this is the definition of an API group for a specific
// resource.
//
// Tips:
// - Prefer using shared errors from `@opengov/bedrock` and `HttpApiError` when
//   that makes sense.
// - When working with custom errors, be careful not to expose information from
//   internal errors to the client.
// - Use `OpenApi` annotations to provide additional information about the
//   endpoint. These will make it into the auto-generated OpenAPI spec and
//   documentation.
export const TodoApi = HttpApiGroup.make('todo')
  .add(
    HttpApiEndpoint.get('findById', '/:id')
      .setPath(TodoPathParamsSchema)
      .addSuccess(TodoModel.json)
      .annotate(OpenApi.Summary, 'Find Todo by ID')
      .annotate(OpenApi.Description, 'Retrieve a todo by ID')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(TodoNotFoundError)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.get('findMany', '/')
      .setPath(EntityPathParamsSchema)
      .addSuccess(Schema.Array(TodoModel.json))
      .annotate(OpenApi.Summary, 'List Todos')
      .annotate(OpenApi.Description, 'Retrieve a list of todos')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.post('create', '/')
      .setPath(EntityPathParamsSchema)
      .setPayload(TodoModel.jsonCreate)
      .addSuccess(TodoModel.json)
      .annotate(OpenApi.Summary, 'Create Todo')
      .annotate(OpenApi.Description, 'Create a new todo')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.patch('update', '/:id')
      .setPath(TodoPathParamsSchema)
      .setPayload(TodoModel.jsonUpdate)
      .addSuccess(TodoModel.json)
      .annotate(OpenApi.Summary, 'Update Todo')
      .annotate(OpenApi.Description, 'Update an existing todo')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(TodoNotFoundError)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.del('delete', '/:id')
      .setPath(TodoPathParamsSchema)
      .annotate(OpenApi.Summary, 'Delete Todo')
      .annotate(OpenApi.Description, 'Delete a todo by ID')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(TodoNotFoundError)
      .addError(InfrastructureError),
  )
  .middleware(AuthMiddleware)
  .prefix('/todo');
