import { HttpApiSchema, HttpServerRequest } from '@effect/platform';
import { Cause, Effect, Layer, pipe, Schema } from 'effect';

import { InfrastructureError } from '../core/errors';
import { EntityContext, EntityIdSchema, EntitySlugSchema, type EntitySlug } from './entity';
import { EntityMiddleware } from './entity-middleware';
import { EntityService } from './entity-service';

export class EntityMiddlewareInternalError extends Schema.TaggedError<EntityMiddlewareInternalError>(
  'EntityMiddlewareInternalError',
)('EntityMiddlewareInternalError', {}, HttpApiSchema.annotations({ status: 500 })) {}

type EntityIdFromPathSchema = Schema.Schema<typeof EntityIdSchema.Type, string, never>;

const makeEntityIdFromPathSchema = (prefix: `/${string}/`): EntityIdFromPathSchema =>
  Schema.compose(
    Schema.String,
    Schema.TemplateLiteralParser(prefix, Schema.UUID, '/', Schema.String),
  ).pipe(
    Schema.transform(EntityIdSchema, {
      strict: true,
      decode: ([_prefix, uuid, _slash, _rest]) => uuid,
      encode: (uuid) => [prefix, uuid, '/', ''] as const,
    }),
    Schema.asSchema,
  );

const getEntityUuidUrlParam = Effect.fn(function* <
  EntityUrlParamSchema extends Schema.Schema<typeof EntityIdSchema.Type, string, R>,
  R = never,
>(
  /**
   * A schema that goes from a string representing the URL path to the `entityId`.
   *
   * @see {@link makeEntityIdFromPathSchema}
   *
   * @example
   * ```ts
   * const schema = Schema.compose(
   *   Schema.String,
   *   Schema.TemplateLiteralParser('/api/v1/', Schema.UUID, '/', Schema.String),
   * ).pipe(
   *   Schema.transform(EntityIdSchema, {
   *     strict: true,
   *     decode: ([_prefix, uuid, _slash, _rest]) => uuid,
   *     encode: (uuid) => ['/api/v1/', uuid, '/', ''] as const,
   *   }),
   * );
   * ```
   */
  schema: EntityUrlParamSchema,
) {
  const request = yield* HttpServerRequest.HttpServerRequest;
  return yield* Schema.decode(schema)(request.url).pipe(
    Effect.tapError((e) => Effect.logError('Error obtaining entityId from path params', e)),
    Effect.mapError(() => new EntityMiddlewareInternalError()),
  );
});

/**
 * A schema that extracts the subdomain from a URL.
 *
 * @example
 * ```ts
 * const decode = Schema.decode(subdomainFromUrlSchema)
 * const entitySlug = yield* decode('https://entity-slug.ub.opengov.com/')
 * console.log(entitySlug) // 'entity-slug'
 * ```
 */
const subdomainFromUrlSchema = Schema.String.pipe(
  // Parse as URL
  Schema.compose(Schema.URL),
  // Grab hostname (pluck doesn't work for a class instance property)
  Schema.transform(Schema.String, {
    decode: (url) => url.hostname,
    encode: (hostname) => new URL(`https://${hostname}`),
  }),
  // Parse hostname parts (we only care about the leftmost)
  Schema.compose(Schema.TemplateLiteralParser(Schema.String, '.', Schema.String)),
  // Extract the first result (the subdomain)
  Schema.transform(Schema.String, {
    strict: true,
    decode: ([subdomain, _dot, _rest]) => subdomain,
    encode: (subdomain) => [subdomain, '.', ''] as const,
  }),
);

type EntitySlugFromPathSchema = Schema.Schema<EntitySlug, string, never>;

const makeEntitySlugFromPathSchema = (prefix: `/${string}/`): EntitySlugFromPathSchema =>
  pipe(
    Schema.String,
    Schema.transform(Schema.String, {
      decode: (s) => (s.includes('?') ? s.slice(0, s.indexOf('?')) : s),
      encode: (s) => s,
    }),
    Schema.compose(Schema.TemplateLiteralParser(prefix, EntitySlugSchema, '/', Schema.String)),
    Schema.transform(EntitySlugSchema, {
      strict: true,
      decode: ([_prefix, slug, _slash, _rest]) => slug,
      encode: (_toI: string, toA: EntitySlug) => [prefix, toA, '/', ''] as const,
    }),
    Schema.asSchema,
  );

/**
 * Provides `EntityContext` based on the entity slug in the URL path.
 * Expects paths of the form `/${prefix}/${entitySlug}/*`.
 *
 * @example
 * ```ts
 * EntityMiddlewareFromSlugInPath({ prefix: '/api/v1/' })
 * ```
 */
export const EntityMiddlewareFromSlugInPath = ({ prefix }: { readonly prefix: `/${string}/` }) =>
  EntityMiddlewareFromSlugInUrl(
    pipe(
      makeEntitySlugFromPathSchema(prefix),
      Schema.transform(Schema.String, {
        decode: (s) => s as string,
        encode: (s) => s as EntitySlug,
      }),
    ),
  );

/**
 * Provides `EntityContext` based on the slug in the URL, as obtained by the
 * given schema.
 *
 * @example
 * ```ts
 * EntityMiddlewareFromSlugInUrl(Schema.String)
 * ```
 */
export const EntityMiddlewareFromSlugInUrl = (schema: Schema.Schema<string, string, never>) =>
  Layer.effect(
    EntityMiddleware,
    Effect.gen(function* () {
      const entityService = yield* EntityService;
      return Effect.gen(function* () {
        const request = yield* HttpServerRequest.HttpServerRequest;
        const entitySlug = yield* Schema.decode(schema)(request.url);
        const entity = yield* entityService.findBySlug(entitySlug);
        return EntityContext.of(entity);
      }).pipe(
        Effect.mapError((e) =>
          pipe(e, Cause.fail, InfrastructureError.fromCause('Error determining the entity')),
        ),
        Effect.withSpan('EntityMiddleware.fromSlugInSubdomain'),
      );
    }),
  );

/**
 * Provides `EntityContext` based on the subdomain in the URL.
 * E.g. `https://entity-slug.ub.opengov.com/` will look up an entity with slug
 * `entity-slug`
 */
export const EntityMiddlewareFromSlugInSubdomain = () =>
  EntityMiddlewareFromSlugInUrl(subdomainFromUrlSchema);

/**
 * Provides `EntityContext` based on the entity UUID in the URL path.
 *
 * @example
 * ```ts
 * const middleware = EntityMiddlewareFromEntityUuidInPath({ prefix: '/api/v1/' });
 *
 * const routes = Layer.mergeAll(TodoApi, UserApi);
 * const ApiRoutes = HttpLayerRouter.addHttpApi(ExampleApiV1).pipe(
 *   Layer.provide(routes),
 *   Layer.provideMerge(middleware),
 * );
 * ```
 */
export const EntityMiddlewareFromEntityUuidInPath = ({
  prefix,
}: {
  readonly prefix: `/${string}/`;
}) =>
  Layer.effect(
    EntityMiddleware,
    Effect.gen(function* () {
      const entityService = yield* EntityService;
      const schema = makeEntityIdFromPathSchema(prefix);

      return Effect.gen(function* () {
        yield* Effect.logDebug('Entity middleware running');
        const entityId = yield* getEntityUuidUrlParam(schema).pipe(
          Effect.tapError((e) => Effect.logError('Error obtaining entityId from path params', e)),
          Effect.mapError(() => new EntityMiddlewareInternalError()),
        );
        yield* Effect.logDebug('EntityId obtained from path params', entityId);

        const entity = yield* entityService.findById(entityId);
        yield* Effect.logDebug('Found active entity', entity.id);
        return EntityContext.of(entity);
      }).pipe(
        Effect.mapError((e) =>
          pipe(e, Cause.fail, InfrastructureError.fromCause('Error determining the entity')),
        ),
        Effect.withSpan('EntityMiddleware.fromEntityUuidInPath'),
      );
    }),
  );
