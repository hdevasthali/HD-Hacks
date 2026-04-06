import { HttpApiBuilder, HttpServerResponse } from '@effect/platform';
import { Cause, Effect, Option } from 'effect';

import { InfrastructureError, withBaseErrorHandlers } from '@opengov/bedrock';
import { jwtAuthConfig } from '@opengov/bedrock/server';
import { ConfigApiV1 } from '@opengov/template-monorepo-api-protocol';

/** Trim trailing slashes from issuer URL. Auth0 domain prop expects the full URL with protocol. */
const normalizeIssuer = (issuer: string) => issuer.replace(/\/+$/, '');

const getAppConfig = Effect.map(jwtAuthConfig, (jwt) => ({
  auth: {
    clientId: jwt.clientId,
    domain: normalizeIssuer(jwt.issuer),
    audience: jwt.audience.pipe(Option.getOrUndefined),
  },
})).pipe(Effect.cachedWithTTL('1000 millis'), Effect.flatten);

const jsTemplate = (config: Record<string, unknown>) =>
  `window.opengovConfig = ${JSON.stringify(config)};`;

const cacheControlHeaders = {
  'cache-control': 'no-cache, no-store, must-revalidate',
  pragma: 'no-cache',
  expires: '0',
};

export const ConfigApiLive = HttpApiBuilder.group(ConfigApiV1, 'config', (handlers) =>
  handlers
    .handle(
      'appConfigJs',
      Effect.fn(function* () {
        return yield* getAppConfig.pipe(
          Effect.map(jsTemplate),
          Effect.map((res) =>
            HttpServerResponse.text(res, {
              contentType: 'application/javascript',
              headers: { ...cacheControlHeaders },
            }),
          ),
        );
      }, withBaseErrorHandlers),
    )
    .handle(
      'appConfig',
      Effect.fn(function* () {
        return yield* getAppConfig.pipe(
          Effect.flatMap((res) =>
            HttpServerResponse.json(res, {
              headers: { ...cacheControlHeaders },
            }),
          ),
          Effect.catchTag('HttpBodyError', (error) =>
            Effect.logError('error serializing response', error).pipe(
              Effect.flatMap(() =>
                Effect.fail(
                  InfrastructureError.make({
                    cause: Cause.empty,
                    message: 'error serializing response',
                  }),
                ),
              ),
            ),
          ),
        );
      }, withBaseErrorHandlers),
    ),
);
