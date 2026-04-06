import { HttpClient, HttpClientError, HttpClientRequest } from '@effect/platform';
import type { RequestError, ResponseError } from '@effect/platform/HttpClientError';
import {
  Cause,
  Config,
  Context,
  Effect,
  Layer,
  Request,
  RequestResolver,
  Schema,
  Types,
} from 'effect';
import { ParseError } from 'effect/ParseResult';

import { InfrastructureError } from '../core/errors';
import { EntityIdSchema } from '../entity';
import { NonEmptyTrim } from '../schema/string';
import { PlatformApiConfig } from './platform';
import { AuthorizationApiKeySchema } from './platform-auth/platform-headers';

// TODO: expand to include more fields
export const EntityResponseSchema = Schema.Struct({
  id: EntityIdSchema,
  name: NonEmptyTrim.annotations({
    title: 'Entity Name',
  }),
  displayName: NonEmptyTrim.annotations({
    title: 'Display Name',
  }),
  active: Schema.Boolean.annotations({ title: 'Active Status' }),
}).annotations({ title: 'Entity' });

interface GetEntityByUuidRequest extends Request.Request<
  typeof EntityResponseSchema.Type,
  ParseError | HttpClientError.HttpClientError | InfrastructureError
> {
  readonly _tag: 'GetEntityByUuidRequest';
  readonly uuid: string;
}

export const GetEntityByUuidRequest =
  Request.tagged<GetEntityByUuidRequest>('GetEntityByUuidRequest');

interface GetEntityBySlugRequest extends Request.Request<
  typeof EntityResponseSchema.Type,
  ParseError | HttpClientError.HttpClientError | InfrastructureError
> {
  readonly _tag: 'GetEntityBySlugRequest';
  readonly slug: string;
}

export const GetEntityBySlugRequest =
  Request.tagged<GetEntityBySlugRequest>('GetEntityBySlugRequest');

// oxlint-disable-next-line typescript/no-explicit-any
type RequestArgs<A extends Record<string, any>> =
  // oxlint-disable-next-line typescript/ban-types
  Types.Equals<Omit<A, keyof Request.Request<unknown, unknown>>, {}> extends true
    ? void
    : {
        readonly [P in keyof A as P extends '_tag' | keyof Request.Request<unknown, unknown>
          ? never
          : P]: A[P];
      };

const PlatformEntityApiConfig = Config.all({
  platformApi: PlatformApiConfig,
});

const getEntityByIdentifier = (
  platformApiConfig: Config.Config.Success<typeof PlatformApiConfig>,
  httpClient: Effect.Effect.Context<typeof HttpClient.HttpClient>,
  identifier: string,
) =>
  Effect.gen(function* () {
    const request = HttpClientRequest.get(
      `https://${platformApiConfig.host}/api/entity/v1/entities/${identifier}`,
      {
        headers: {
          Accept: 'application/json',
          Authorization: AuthorizationApiKeySchema.make(platformApiConfig.apiKey),
        },
      },
    );

    const response = yield* httpClient.execute(request);
    const json = yield* response.json;

    return yield* Schema.decodeUnknown(EntityResponseSchema, { onExcessProperty: 'ignore' })(json);
  });

const GetEntityByUuidResolver = (
  platformApiConfig: Config.Config.Success<typeof PlatformApiConfig>,
  httpClient: Effect.Effect.Context<typeof HttpClient.HttpClient>,
) =>
  RequestResolver.fromEffect(
    Effect.fn('PlatformEntityApiService.GetEntityByUuidResolver')(function* ({
      uuid,
    }: GetEntityByUuidRequest) {
      return yield* getEntityByIdentifier(platformApiConfig, httpClient, uuid);
    }),
  );

const GetEntityBySlugResolver = (
  platformApiConfig: Config.Config.Success<typeof PlatformApiConfig>,
  httpClient: Effect.Effect.Context<typeof HttpClient.HttpClient>,
) =>
  RequestResolver.fromEffect(
    Effect.fn('PlatformEntityApiService.GetEntityBySlugResolver')(function* ({
      slug,
    }: GetEntityBySlugRequest) {
      return yield* getEntityByIdentifier(platformApiConfig, httpClient, slug);
    }),
  );

const catchToInfrastructureError = <A, E, R>(
  effect: Effect.Effect<A, E | ParseError | RequestError | ResponseError, R>,
) =>
  effect.pipe(
    Effect.tapError((error) => Effect.logError('Error fetching entity', error)),
    Effect.catchTag('ParseError', (error) =>
      InfrastructureError.make({
        message: 'Error parsing entity response',
        cause: Cause.fail(error),
      }),
    ),
    Effect.catchTag('RequestError', (error) =>
      InfrastructureError.make({
        message: 'Error fetching entity',
        cause: Cause.fail(error),
      }),
    ),
    Effect.catchTag('ResponseError', (error) =>
      InfrastructureError.make({
        message: 'Error fetching entity',
        cause: Cause.fail(error),
      }),
    ),
  );

const makePlatformEntityApiService = Effect.fn(function* (
  config: Config.Config.Success<typeof PlatformEntityApiConfig>,
) {
  const httpClient = yield* HttpClient.HttpClient;
  const uuidResolver = GetEntityByUuidResolver(config.platformApi, httpClient);
  const slugResolver = GetEntityBySlugResolver(config.platformApi, httpClient);

  return {
    /**
     * Fetches an entity by UUID using the Platform Entity API.
     */
    getByUuid: (args: RequestArgs<GetEntityByUuidRequest>) =>
      Effect.request(GetEntityByUuidRequest(args), uuidResolver).pipe(
        Effect.withSpan('PlatformEntityApiService.getByUuid'),
        catchToInfrastructureError,
      ),
    /**
     * Fetches an entity by slug using the Platform Entity API.
     */
    getBySlug: (args: RequestArgs<GetEntityBySlugRequest>) =>
      Effect.request(GetEntityBySlugRequest(args), slugResolver).pipe(
        Effect.withSpan('PlatformEntityApiService.getBySlug'),
        catchToInfrastructureError,
      ),
  };
});

export class PlatformEntityApiService extends Context.Tag('PlatformEntityApiService')<
  PlatformEntityApiService,
  Effect.Effect.Success<ReturnType<typeof makePlatformEntityApiService>>
>() {
  static readonly layerConfig = (config: Config.Config.Success<typeof PlatformEntityApiConfig>) =>
    Layer.effect(PlatformEntityApiService, makePlatformEntityApiService(config));

  static readonly layer = () =>
    Layer.effect(
      PlatformEntityApiService,
      Effect.flatMap(PlatformEntityApiConfig, makePlatformEntityApiService),
    );

  static readonly Default = PlatformEntityApiService.layer();
}
