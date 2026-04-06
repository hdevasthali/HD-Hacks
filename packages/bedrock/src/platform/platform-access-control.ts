import { HttpClient, HttpClientError, HttpClientRequest } from '@effect/platform';
import type { RequestError, ResponseError } from '@effect/platform/HttpClientError';
import {
  Cause,
  Config,
  Context,
  Effect,
  Layer,
  Option,
  Request,
  RequestResolver,
  Schema,
  Types,
} from 'effect';
import { ParseError } from 'effect/ParseResult';

import { InfrastructureError } from '../core/errors';
import type { EntityId } from '../entity';
import { PlatformApiConfig } from './platform';
import { AuthorizationApiKeySchema } from './platform-auth/platform-headers';
import type { PlatformUserId } from './platform-auth/platform-user-principal';

export const PermissionSchema = Schema.String.pipe(Schema.brand('Permission'));
export type Permission = typeof PermissionSchema.Type;

export const ClaimSchema = Schema.Struct({
  key: PermissionSchema,
  domainKey: Schema.String,
  domain: Schema.String,
  contextTypes: Schema.Array(Schema.String).pipe(Schema.NullishOr),
  description: Schema.String,
  urn: Schema.String,
});
export type Claim = typeof ClaimSchema.Type;

export const ClaimsResponseSchema = Schema.Struct({
  claims: Schema.Array(ClaimSchema),
});

export const ApiErrorSchema = Schema.Struct({
  code: Schema.String,
  status: Schema.String,
  message: Schema.String,
});

interface GetUserEntityClaimsRequest extends Request.Request<
  typeof ClaimsResponseSchema.Type,
  ParseError | HttpClientError.HttpClientError | InfrastructureError
> {
  readonly _tag: 'GetUserEntityClaimsRequest';
  userId: PlatformUserId;
  entityId: EntityId;
  domain: string;
}

export const GetUserEntityClaimsRequest = Request.tagged<GetUserEntityClaimsRequest>(
  'GetUserEntityClaimsRequest',
);

// Necessary `any`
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

const PlatformAccessControlConfig = Config.all({
  platformApi: PlatformApiConfig,
  claimsCache: Config.all({
    capacity: Config.number('CAPACITY').pipe(Config.withDefault(1000)),
    timeToLive: Config.duration('TTL_SECONDS').pipe(Config.withDefault('30 seconds')),
  }).pipe(Config.nested('CACHE'), Config.nested('AUTH')),
});

const GetUserEntityClaimsResolver = (
  platformApiConfig: Config.Config.Success<typeof PlatformApiConfig>,
  httpClient: Effect.Effect.Context<typeof HttpClient.HttpClient>,
) =>
  RequestResolver.fromEffect(
    Effect.fn('PlatformAccessControlClient.GetUserEntityClaimsResolver')(function* ({
      userId,
      entityId,
      domain,
    }: GetUserEntityClaimsRequest) {
      const request = HttpClientRequest.get(
        `https://${platformApiConfig.host}/api/access/policy/v1/claims/grant`,
        {
          headers: {
            Accept: 'application/json',
            Authorization: AuthorizationApiKeySchema.make(platformApiConfig.apiKey),
          },
          urlParams: new URLSearchParams({
            subject: `urn:opengov:platform:user/${userId}`,
            context: `urn:opengov:platform:entity/${entityId}`,
            domain,
          }),
        },
      );

      const response = yield* httpClient.execute(request);
      const json = yield* response.json;

      return yield* Schema.decodeUnknownOption(ApiErrorSchema)(json).pipe(
        Option.match({
          onNone: () => Schema.decodeUnknown(ClaimsResponseSchema)(json),
          onSome: (apiError) =>
            Effect.gen(function* () {
              yield* Effect.logError('Claims API returned error', apiError, {
                request: request.toString(),
                response: JSON.stringify(response),
              });
              return yield* new InfrastructureError({
                message: `Claims API error: ${apiError.status} - ${apiError.message}`,
                cause: Cause.empty,
              });
            }),
        }),
      );
    }),
  );

const catchToInfrastructureError = <A, E, R>(
  effect: Effect.Effect<A, E | ParseError | RequestError | ResponseError, R>,
) =>
  effect.pipe(
    Effect.catchTag('ParseError', (error) =>
      InfrastructureError.make({
        message: 'Error parsing claims response',
        cause: Cause.fail(error),
      }),
    ),
    Effect.catchTag('RequestError', (error) =>
      InfrastructureError.make({
        message: 'Error fetching claims',
        cause: Cause.fail(error),
      }),
    ),
    Effect.catchTag('ResponseError', (error) =>
      InfrastructureError.make({
        message: 'Error fetching claims',
        cause: Cause.fail(error),
      }),
    ),
  );

const makePlatformAccessControl = Effect.fn(function* (
  config: Config.Config.Success<typeof PlatformAccessControlConfig>,
) {
  const userEntityClaimsCache = yield* Request.makeCache(config.claimsCache);
  const httpClient = yield* HttpClient.HttpClient;

  return {
    /**
     * Uses the [Platform Policy
     * API](https://github.com/OpenGov/ace-service/blob/main/docs/api/policy.adoc#list-user-claims)
     * to fetch the claims for a given user and entity in a given domain.
     */
    getUserEntityClaims: (args: RequestArgs<GetUserEntityClaimsRequest>) =>
      Effect.request(
        GetUserEntityClaimsRequest(args),
        GetUserEntityClaimsResolver(config.platformApi, httpClient),
      ).pipe(
        Effect.withSpan('PlatformAccessControl.getUserEntityClaims'),
        Effect.withRequestCache(userEntityClaimsCache),
        catchToInfrastructureError,
      ),
  };
});

export class PlatformAccessControl extends Context.Tag('PlatformAccessControl')<
  PlatformAccessControl,
  Effect.Effect.Success<ReturnType<typeof makePlatformAccessControl>>
>() {
  static readonly layerConfig = (
    config: Config.Config.Success<typeof PlatformAccessControlConfig>,
  ) => Layer.effect(PlatformAccessControl, makePlatformAccessControl(config));

  static readonly layer = () =>
    Layer.effect(
      PlatformAccessControl,
      Effect.flatMap(PlatformAccessControlConfig, makePlatformAccessControl),
    );

  static readonly Default = PlatformAccessControl.layer();
}
