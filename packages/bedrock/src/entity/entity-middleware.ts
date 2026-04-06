import { HttpApiMiddleware } from '@effect/platform';
import { Schema } from 'effect';

import { InfrastructureError } from '../core/errors';
import { EntityContext, EntityNotFoundError, EntitySlugSchema } from './entity';

/**
 * Represents the path parameters for an entity endpoint.
 *
 * @example
 * ```ts
 * // To obtain params from `/api/v1/:entitySlug/todos/:id`:
 * const TodoPathParamsSchema = EntityPathParamsSchema.pipe(
 *   Schema.extend(Schema.Struct({ id: TodoIdSchema })),
 * );
 * ```
 */
export const EntityPathParamsSchema = Schema.Struct({
  entitySlug: EntitySlugSchema,
});

/**
 * Middleware that provides `EntityContext` based on the URL path.
 *
 * It expects the URL path to be of the form `/${prefix}/${entitySlug}/*`. This
 * assumption will not be necessary when
 * https://github.com/Effect-TS/effect/issues/5747 is resolved, as it will allow
 * us to access the `RouteContext`.
 *
 * @example
 * ```ts
 * import { EntityMiddlewareFromEntityUuidInPath } from '@opengov/bedrock/server';
 *
 * const middleware = EntityMiddlewareFromEntityUuidInPath({ prefix: '/api/v1/' });
 *
 * const routes = Layer.mergeAll(TodoApi, UserApi);
 * const ApiRoutes = HttpLayerRouter.addHttpApi(ExampleApiV1).pipe(
 *   Layer.provide(routes),
 *   Layer.provideMerge(middleware),
 * );
 * ```
 */
export class EntityMiddleware extends HttpApiMiddleware.Tag<EntityMiddleware>()(
  'EntityMiddleware',
  {
    failure: Schema.Union(EntityNotFoundError, InfrastructureError),
    provides: EntityContext,
  },
) {}
