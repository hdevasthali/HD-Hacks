import { HttpApiBuilder } from '@effect/platform';
import { Effect, Layer } from 'effect';

import { withBaseErrorHandlers } from '@opengov/bedrock';
import { withTenantIsolation } from '@opengov/bedrock/server';
import { ExampleApiV1 } from '@opengov/template-monorepo-api-protocol';
import { TodoService } from '@opengov/template-monorepo-services';

// Learning notes: This is the implementation of an API group for a specific
// resource. It must follow the definition from the api protocol package.
//
// Generally, implementations should be thin, with the business logic being
// delegated to services.
//
// Tips:
// - Use `withBaseErrorHandlers` to handle common error cases.
// - Use `withTenantIsolation` in handlers to enforce RLS for the request. This
//   pins a database connection for the request's duration and sets the
//   tenant GUC. Thanks to idempotency, calling it in services too is a no-op.
// - Dependencies that themselves depend on layers that will be provided by a
//   middleware should be provided for each handler. Unfortunately, this is the
//   case with most services, as they typically depend on `EntityContext`,
//   provided by the `EntityMiddleware`.
export const TodoApiLive = HttpApiBuilder.group(ExampleApiV1, 'todo', (handlers) =>
  handlers
    .handle('findById', ({ path: { id } }) =>
      Effect.flatMap(TodoService, (service) => service.findById(id)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    )
    .handle('findMany', () =>
      Effect.flatMap(TodoService, (service) => service.findMany()).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    )
    .handle('create', ({ payload }) =>
      Effect.flatMap(TodoService, (service) => service.create(payload)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    )
    .handle('update', ({ path: { id }, payload }) =>
      Effect.flatMap(TodoService, (service) => service.update(id, payload)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    )
    .handle('delete', ({ path: { id } }) =>
      Effect.flatMap(TodoService, (service) => service.delete(id)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    ),
).pipe(Layer.provide(TodoService.Default));
