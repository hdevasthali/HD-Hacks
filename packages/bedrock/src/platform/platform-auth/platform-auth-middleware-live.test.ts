import {
  HttpApi,
  HttpApiBuilder,
  HttpApiEndpoint,
  HttpApiGroup,
  HttpServer,
  HttpServerRequest,
  HttpServerResponse,
  OpenApi,
} from '@effect/platform';
import { describe, expect, it } from 'bun:test';
import { Cache, Effect, Layer, ManagedRuntime, Redacted, Schema, TestContext } from 'effect';

import { sampleOne } from '../../testing/sample';
import { PlatformPrincipalContext } from './platform-auth';
import {
  AuthMiddleware,
  AuthError,
  JwtLookupError,
  OpenGovJwtPayloadSchema,
} from './platform-auth-middleware';
import {
  AuthMiddlewareLive,
  PlatformSessionSchema,
  PlatformSessionStore,
  PlatformUserAuthJwtStore,
  type PlatformApiKeySessionCache,
  type PlatformUserAuthJwtStoreCache,
} from './platform-auth-middleware-live';
import { AuthorizationApiKeySchema } from './platform-headers';
import { PlatformUserPrincipalSchema } from './platform-user-principal';

// --- Helpers ---

const parseResponse =
  <A, I, R>(schema: Schema.Schema<A, I, R>) =>
  (response: HttpServerResponse.HttpServerResponse) =>
    response.pipe(
      HttpServerResponse.toWeb,
      (response) => Effect.promise(() => response.json()),
      Effect.andThen(Schema.decodeUnknown(schema)),
    );

const MockCacheMaker = <K, V, E>({ defaultError }: { defaultError: E }) => {
  const mockCacheDefaults = {
    lookup: () => Effect.fail(defaultError),
    timeToLive: '1 hour' as const,
    capacity: 1000,
  };
  return {
    unused: () => Cache.make<K, V, E>(mockCacheDefaults),
    sync: (lookup: (key: K) => V) =>
      Cache.make<K, V, E>({
        ...mockCacheDefaults,
        lookup: (key: K) => Effect.succeed(lookup(key)),
      }),
    fail: (error: E) =>
      Cache.make<K, V, E>({
        ...mockCacheDefaults,
        lookup: () => Effect.fail(error),
      }),
  };
};

const jwtStoreCacheMaker = MockCacheMaker<
  Redacted.Redacted,
  typeof OpenGovJwtPayloadSchema.Type,
  JwtLookupError
>({ defaultError: new JwtLookupError({ message: 'Not implemented' }) });
const platformSessionStoreCacheMaker = MockCacheMaker<
  Redacted.Redacted,
  typeof PlatformSessionSchema.Type,
  AuthError
>({ defaultError: new AuthError({ cause: 'Not implemented' }) });

// --- Test API ---

/**
 * Test API that responds with the authenticated user principal.
 */
const TestApi = HttpApi.make('TestApi').add(
  HttpApiGroup.make('test')
    .add(
      HttpApiEndpoint.get('me', '/me')
        .addSuccess(PlatformUserPrincipalSchema)
        .annotate(OpenApi.Summary, 'Get current user')
        .annotate(OpenApi.Description, 'Returns the authenticated user principal'),
    )
    .middleware(AuthMiddleware)
    .prefix('/test'),
);

const TestApiLayer = HttpApiBuilder.group(TestApi, 'test', (handlers) =>
  handlers.handle('me', () =>
    Effect.gen(function* () {
      return yield* PlatformPrincipalContext;
    }),
  ),
);

/**
 * Creates a test API with mocked stores.
 */
const makeTestApi = ({
  jwtCache = jwtStoreCacheMaker.unused(),
  sessionCache = platformSessionStoreCacheMaker.unused(),
}: {
  jwtCache?: Effect.Effect<PlatformUserAuthJwtStoreCache>;
  sessionCache?: Effect.Effect<PlatformApiKeySessionCache>;
} = {}) =>
  HttpApiBuilder.httpApp.pipe(
    Effect.provide(
      HttpApiBuilder.api(TestApi).pipe(
        Layer.provideMerge(TestApiLayer),
        Layer.provideMerge(
          AuthMiddlewareLive.pipe(
            Layer.provideMerge(Layer.effect(PlatformUserAuthJwtStore, jwtCache)),
            Layer.provideMerge(Layer.effect(PlatformSessionStore, sessionCache)),
          ),
        ),
        Layer.provideMerge(HttpApiBuilder.Router.Live),
        Layer.provideMerge(HttpApiBuilder.Middleware.layer),
      ),
    ),
  );

const testRuntime = ManagedRuntime.make(
  Layer.mergeAll(TestContext.TestContext, HttpServer.layerContext),
);

// --- Test Data ---

const mockPlatformUserPrincipal = sampleOne(PlatformUserPrincipalSchema);
const mockSession = sampleOne(PlatformSessionSchema, {
  uuid: mockPlatformUserPrincipal.id,
});
const mockJwtPayload = sampleOne(OpenGovJwtPayloadSchema, (generated) => {
  return {
    'https://opengov.com/platform_user': {
      ...generated['https://opengov.com/platform_user'],
      uuid: mockPlatformUserPrincipal.id,
    },
    'https://opengov.com/urn': `urn:opengov:platform:user/${mockPlatformUserPrincipal.id}`,
  };
});

// --- Tests ---

describe('AuthMiddlewareLive', () => {
  describe('platformApiKey', () => {
    it('should successfully authenticate with valid API key header', () =>
      Effect.gen(function* () {
        const testApi = yield* makeTestApi({
          sessionCache: platformSessionStoreCacheMaker.sync((key) => {
            expect(Redacted.value(key)).toEqual('test-api-key');
            return mockSession;
          }),
        });

        const request = HttpServerRequest.fromWeb(
          new Request('http://localhost/test/me', {
            method: 'GET',
            headers: {
              Authorization: AuthorizationApiKeySchema.make(Redacted.make('test-api-key')),
            },
          }),
        );

        const principalFromResponse = yield* testApi.pipe(
          Effect.provideService(HttpServerRequest.HttpServerRequest, request),
          Effect.andThen(parseResponse(PlatformUserPrincipalSchema)),
        );

        expect(principalFromResponse.id).toEqual(mockPlatformUserPrincipal.id);
      }).pipe(testRuntime.runPromise));

    it('should handle API key with "Token " prefix', () =>
      Effect.gen(function* () {
        const testApi = yield* makeTestApi({
          sessionCache: platformSessionStoreCacheMaker.sync((key) => {
            expect(Redacted.value(key)).toEqual('test-api-key');
            return mockSession;
          }),
        });

        const request = HttpServerRequest.fromWeb(
          new Request('http://localhost/test/me', {
            method: 'GET',
            headers: {
              Authorization: 'Token test-api-key',
            },
          }),
        );

        const principalFromResponse = yield* testApi.pipe(
          Effect.provideService(HttpServerRequest.HttpServerRequest, request),
          Effect.andThen(parseResponse(PlatformUserPrincipalSchema)),
        );

        expect(principalFromResponse.id).toEqual(mockPlatformUserPrincipal.id);
      }).pipe(testRuntime.runPromise));

    it('should fail with AuthError when session lookup fails', () =>
      Effect.gen(function* () {
        const testApi = yield* makeTestApi({
          sessionCache: platformSessionStoreCacheMaker.fail(
            new AuthError({ cause: 'Invalid API key' }),
          ),
        });

        const request = HttpServerRequest.fromWeb(
          new Request('http://localhost/test/me', {
            method: 'GET',
            headers: {
              Authorization: AuthorizationApiKeySchema.make(Redacted.make('invalid-key')),
            },
          }),
        );

        const response = yield* testApi.pipe(
          Effect.provideService(HttpServerRequest.HttpServerRequest, request),
        );

        const webResponse = yield* response.pipe(HttpServerResponse.toWeb, Effect.succeed);
        expect(webResponse.status).toBe(401);
      }).pipe(testRuntime.runPromise));

    it('should fail with AuthError when header format is invalid', () =>
      Effect.gen(function* () {
        const testApi = yield* makeTestApi();

        const request = HttpServerRequest.fromWeb(
          new Request('http://localhost/test/me', {
            method: 'GET',
            headers: {
              Authorization: 'Invalid format',
            },
          }),
        );

        const response = yield* testApi.pipe(
          Effect.provideService(HttpServerRequest.HttpServerRequest, request),
        );

        const webResponse = yield* response.pipe(HttpServerResponse.toWeb, Effect.succeed);
        expect(webResponse.status).toBe(401);
      }).pipe(testRuntime.runPromise));
  });

  describe('platformBearerToken', () => {
    it('should successfully authenticate with valid bearer token', () =>
      Effect.gen(function* () {
        const testApi = yield* makeTestApi({
          jwtCache: jwtStoreCacheMaker.sync(() => mockJwtPayload),
        });

        const request = HttpServerRequest.fromWeb(
          new Request('http://localhost/test/me', {
            method: 'GET',
            headers: {
              Authorization: 'Bearer valid-bearer-token',
            },
          }),
        );

        const principal = yield* testApi.pipe(
          Effect.provideService(HttpServerRequest.HttpServerRequest, request),
          Effect.andThen(parseResponse(PlatformUserPrincipalSchema)),
        );

        expect(principal.id).toEqual(mockPlatformUserPrincipal.id);
      }).pipe(testRuntime.runPromise));

    it('should fail with AuthError when JWT lookup fails', () =>
      Effect.gen(function* () {
        const testApi = yield* makeTestApi({
          jwtCache: jwtStoreCacheMaker.fail(new JwtLookupError({ message: 'Invalid token' })),
        });

        const request = HttpServerRequest.fromWeb(
          new Request('http://localhost/test/me', {
            method: 'GET',
            headers: {
              Authorization: 'Bearer invalid-token',
            },
          }),
        );

        const response = yield* testApi.pipe(
          Effect.provideService(HttpServerRequest.HttpServerRequest, request),
        );

        const webResponse = yield* response.pipe(HttpServerResponse.toWeb, Effect.succeed);
        expect(webResponse.status).toBe(401);
      }).pipe(testRuntime.runPromise));
  });
});
