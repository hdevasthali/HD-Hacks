import { FetchHttpClient, HttpClient } from '@effect/platform';
import {
  Cache,
  Config,
  Context,
  Duration,
  Effect,
  Exit,
  Layer,
  Option,
  pipe,
  Redacted,
  Schema,
} from 'effect';
import jwt from 'jsonwebtoken';
import { JwksClient as _JwksClient } from 'jwks-rsa';

import { platformApiConfig } from '../../core/config';
import {
  AuthError,
  AuthInternalError,
  AuthMiddleware,
  JwtLookupError,
  OpenGovJwtPayloadSchema,
  type PlatformApiKeySecurity,
} from './platform-auth-middleware';
import { AuthorizationApiKeySchema } from './platform-headers';
import { PlatformUserIdSchema, PlatformUserPrincipalSchema } from './platform-user-principal';

const JwtPayloadSchema = Schema.Record({ key: Schema.String, value: Schema.Unknown }).pipe(
  Schema.extend(
    Schema.Struct({
      iss: Schema.String.pipe(Schema.optional),
      aud: Schema.Union(Schema.Array(Schema.String).pipe(Schema.mutable), Schema.String).pipe(
        Schema.optional,
      ),
      sub: Schema.String.pipe(Schema.optional),
      exp: Schema.Number.pipe(Schema.optional),
      nbf: Schema.Number.pipe(Schema.optional),
      iat: Schema.Number.pipe(Schema.optional),
      jti: Schema.String.pipe(Schema.optional),
    }),
  ),
);

export const jwtAuthConfig = Config.nested('AUTH')(
  Config.all({
    issuer: Config.string('ISSUER').pipe(Config.withDescription('The issuer of the JWT')),
    clientId: Config.string('CLIENT_ID').pipe(Config.withDescription('The client ID for the JWT')),
    jwksCacheMaxAgeSeconds: Config.number('JWKS_CACHE_MAX_AGE_SECONDS').pipe(
      Config.withDescription('The maximum age of the JWKS cache in seconds'),
      Config.withDefault(600),
    ),
    audience: Config.string('AUDIENCE').pipe(
      Config.withDescription('The audience of the JWT'),
      Config.option,
    ),
    jwksCache: Config.nested('JWKS_CACHE')(
      Config.all({
        enabled: Config.boolean('ENABLED').pipe(
          Config.withDefault(false),
          Config.withDescription('Whether to cache the JWKS'),
        ),
        maxEntries: Config.number('MAX_ENTRIES').pipe(
          Config.withDefault(1000),
          Config.withDescription('The maximum number of JWKS entries to cache'),
        ),
        ttl: Config.number('TTL_SECONDS').pipe(
          Config.withDefault(600),
          Config.withDescription('The time-to-live of the JWKS cache in seconds'),
        ),
      }),
    ).pipe(Config.option),
    tokenCache: Config.nested('TOKEN_CACHE')(
      Config.all({
        maxEntries: Config.number('MAX_ENTRIES').pipe(
          Config.withDefault(1000),
          Config.withDescription('The maximum number of tokens to cache'),
        ),
        ttl: Config.number('TTL_SECONDS').pipe(
          Config.withDefault(600),
          Config.withDescription('The time-to-live of the token cache in seconds'),
        ),
      }),
    ),
  }),
);

const makeJwtStore = Effect.fn(function* <A extends typeof JwtPayloadSchema.Type, I, R>(
  config: Config.Config.Success<typeof jwtAuthConfig>,
  schema: Schema.Schema<A, I, R>,
) {
  const client = yield* Effect.try(
    () =>
      new _JwksClient({
        jwksUri: `${config.issuer}.well-known/jwks.json`,
        timeout: 30000,
        ...config.jwksCache.pipe(
          Option.match({
            onSome: (cache) => ({
              cache: cache.enabled,
              cacheMaxAge: cache.ttl * 1000,
              cacheMaxEntries: cache.maxEntries,
            }),
            onNone: () => ({ cache: false }),
          }),
        ),
      }),
  );

  const verify = (token: Redacted.Redacted) =>
    Effect.promise(
      () =>
        new Promise((resolve, reject) => {
          jwt.verify(
            Redacted.value(token),
            (header, cb) => {
              void client
                .getSigningKey(header.kid)
                .then((key) => cb(null, key.getPublicKey()))
                .catch((err: unknown) => cb(err as Error));
            },
            {
              issuer: config.issuer,
              algorithms: ['RS256'],
            },
            (err, result) => (err ? reject(err) : resolve(result)),
          );
        }),
    ).pipe(
      Effect.flatMap(Schema.decodeUnknown(schema)),
      Effect.mapError(JwtLookupError.fromCause('Jwt verification failed')),
      Effect.withSpan('JwtClient.verify'),
    );

  return yield* Cache.makeWith<Redacted.Redacted, A, JwtLookupError, R>({
    capacity: config.tokenCache.maxEntries,
    timeToLive: Exit.match({
      onFailure: () => 0,
      onSuccess: (payload) =>
        payload.exp ? payload.exp * 1000 - Date.now() : Duration.seconds(config.tokenCache.ttl),
    }),
    lookup: Effect.fn(function* (token) {
      if (Redacted.value(token) === '') {
        return yield* new JwtLookupError({ message: 'Invalid auth header' });
      }

      return yield* verify(token);
    }),
  });
});

export type PlatformUserAuthJwtStoreCache = Cache.Cache<
  Redacted.Redacted<string>,
  typeof OpenGovJwtPayloadSchema.Type,
  JwtLookupError
>;

export class PlatformUserAuthJwtStore extends Context.Tag('PlatformUserAuthJwtStore')<
  PlatformUserAuthJwtStore,
  PlatformUserAuthJwtStoreCache
>() {
  static readonly layerFromConfig = (config: Config.Config.Success<typeof jwtAuthConfig>) =>
    Layer.effect(PlatformUserAuthJwtStore, makeJwtStore(config, OpenGovJwtPayloadSchema));

  static readonly Default = Layer.effect(
    PlatformUserAuthJwtStore,
    Effect.flatMap(jwtAuthConfig, (config) => makeJwtStore(config, OpenGovJwtPayloadSchema)),
  );
}

const apiKeyAuthConfigInner = Config.all({
  cache: Config.nested('CACHE')(
    Config.all({
      maxEntries: Config.number('MAX_ENTRIES').pipe(
        Config.withDefault(1000),
        Config.withDescription('The maximum number of API key sessions to cache'),
      ),
      ttl: Config.number('TTL_SECONDS').pipe(
        Config.withDefault(600),
        Config.withDescription('The time-to-live of the API key session cache in seconds'),
      ),
    }),
  ),
}).pipe(Config.nested('PLATFORM_SESSION'));

export const platformSessionConfig = Config.all({
  auth: apiKeyAuthConfigInner,
  platformApi: platformApiConfig,
});

/**
 * Schema for the Platform API session response.
 *
 * @example
 * ```json
 * {
 *   "id": 258963,
 *   "uuid": "4c3f3511-27d4-4ad9-90ab-3c145e0457a0",
 *   "email": "ai-services+agents-backend@opengov.com",
 *   "title": "Service User",
 *   "department": null,
 *   "role": {
 *     "name": "opengov_admin",
 *     "display_name": "OpenGov Administrator"
 *   },
 *   "groups": [
 *     "opengov"
 *   ],
 *   "first_name": "OpenGov Services",
 *   "last_name": "Agents Backend",
 *   "entity_id": 15,
 *   "created_at": "2025-11-03T23:29:03.808757",
 *   "last_seen": null,
 *   "updated_at": "2025-11-03T23:29:03.808757"
 * }
 * ```
 */
export const PlatformSessionSchema = Schema.Struct({
  id: Schema.Number,
  uuid: Schema.UUID,
  email: Schema.String,
  first_name: Schema.String,
  last_name: Schema.String,
  role: Schema.Struct({
    name: Schema.String,
  }),
  entity_id: Schema.Number,
});

/**
 * Fetches the session for a given Platform API key.
 *
 * @see {@link PlatformSessionSchema} for the schema of the session response.
 */
const fetchSessionForApiKey = Effect.fn('AuthMiddleware.fetchSessionForApiKey')(function* (
  apiKey: Redacted.Redacted,
  config: Config.Config.Success<typeof platformSessionConfig>,
) {
  const sessionJson = yield* HttpClient.get(`https://${config.platformApi.host}/api/v3/session`, {
    headers: {
      Authorization: AuthorizationApiKeySchema.make(apiKey),
    },
  }).pipe(
    Effect.tap((response) =>
      response.status === 401
        ? Effect.fail(new AuthError({ cause: 'Unauthorized' }))
        : response.status >= 400
          ? Effect.die(
              new AuthInternalError({ cause: `Platform API returned HTTP ${response.status}` }),
            )
          : Effect.void,
    ),
    Effect.andThen((response) => response.json),
    Effect.tapError((error) => Effect.logError('Error getting session', error)),
    Effect.catchAll((error) =>
      error instanceof AuthError
        ? Effect.fail(error)
        : Effect.die(AuthInternalError.fromCause(error)),
    ),
    Effect.provide(FetchHttpClient.layer),
  );

  // Parse session response
  const session = yield* pipe(
    sessionJson,
    Schema.decodeUnknown(PlatformSessionSchema, {
      onExcessProperty: 'ignore',
    }),
    Effect.tapError((error) => Effect.logError('Error decoding session', error)),
    Effect.mapError(() => new AuthError()),
  );

  return session;
});

export type PlatformApiKeySessionCache = Cache.Cache<
  Redacted.Redacted,
  typeof PlatformSessionSchema.Type,
  AuthError
>;

const makePlatformApiKeySessionCache = (
  config: Config.Config.Success<typeof platformSessionConfig>,
) =>
  Cache.make({
    lookup: (apiKey: Redacted.Redacted) => fetchSessionForApiKey(apiKey, config),
    timeToLive: Duration.seconds(config.auth.cache.ttl),
    capacity: config.auth.cache.maxEntries,
  });

export class PlatformSessionStore extends Context.Tag('PlatformSessionStore')<
  PlatformSessionStore,
  PlatformApiKeySessionCache
>() {
  static readonly layerFromConfig = (config: Config.Config.Success<typeof platformSessionConfig>) =>
    Layer.effect(PlatformSessionStore, makePlatformApiKeySessionCache(config));

  static readonly Default = Layer.effect(
    PlatformSessionStore,
    Effect.flatMap(platformSessionConfig, makePlatformApiKeySessionCache),
  );
}

const middlewareConfig = Config.all({
  platformSessionStore: platformSessionConfig,
  jwtStore: jwtAuthConfig,
});

export const AuthMiddlewareMake: Effect.Effect<
  PlatformApiKeySecurity,
  never,
  PlatformUserAuthJwtStore | PlatformSessionStore
> = Effect.gen(function* () {
  const jwtStore = yield* PlatformUserAuthJwtStore;
  const platformSessionStore = yield* PlatformSessionStore;

  return {
    platformApiKey: Effect.fn('AuthMiddleware.platformApiKey')(
      function* (headerValue) {
        const [_prefix, apiKey] = yield* pipe(
          headerValue,
          Redacted.value,
          Schema.decodeUnknown(AuthorizationApiKeySchema),
        );

        const session = yield* platformSessionStore.get(apiKey);
        return PlatformUserPrincipalSchema.make({
          id: PlatformUserIdSchema.make(session.uuid),
          urn: `urn:opengov:platform:user/${session.uuid}`,
          email: session.email,
        });
      },
      Effect.mapError((error) => new AuthError({ cause: error })),
    ),
    platformBearerToken: Effect.fn('AuthMiddleware.platformBearerToken')(
      function* (bearerToken) {
        const verifiedToken = yield* jwtStore.get(bearerToken);
        return PlatformUserPrincipalSchema.make({
          id: PlatformUserIdSchema.make(verifiedToken['https://opengov.com/platform_user'].uuid),
          urn: verifiedToken['https://opengov.com/urn'],
          email: verifiedToken.email,
          delphiusRole: verifiedToken['https://opengov.com/platform_user'].delphius_role,
        });
      },
      Effect.mapError((error) => new AuthError({ cause: error })),
    ),
  };
});

export const AuthMiddlewareLive = Layer.effect(AuthMiddleware, AuthMiddlewareMake);

export const AuthMiddlewareLiveConfig = (config: Config.Config.Success<typeof middlewareConfig>) =>
  AuthMiddlewareLive.pipe(
    Layer.provideMerge(
      Layer.mergeAll(
        PlatformUserAuthJwtStore.layerFromConfig(config.jwtStore),
        PlatformSessionStore.layerFromConfig(config.platformSessionStore),
      ),
    ),
  );

/**
 * Creates the AuthMiddleware layer with the default configuration.
 */
export const AuthMiddlewareLiveDefault = middlewareConfig.pipe(
  Effect.map(AuthMiddlewareLiveConfig),
  Layer.unwrapEffect,
);
