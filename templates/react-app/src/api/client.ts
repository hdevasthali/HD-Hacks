import { FetchHttpClient, HttpApiClient, HttpClient, HttpClientRequest } from '@effect/platform';
import { Effect, Layer } from 'effect';

import { AppRuntime } from './app-runtime';
import { AppApiV1 } from './protocol';

export class ApiClient extends Effect.Service<ApiClient>()('ApiClient', {
  effect: HttpApiClient.make(AppApiV1),
  dependencies: [FetchHttpClient.layer],
}) {}

const AuthenticatedHttpClient = Layer.effect(
  HttpClient.HttpClient,
  Effect.gen(function* () {
    const appRuntime = yield* AppRuntime;
    const baseClient = yield* HttpClient.HttpClient;
    return baseClient.pipe(
      HttpClient.mapRequestEffect((request) =>
        appRuntime.bearerToken.get.pipe(
          Effect.map((token) => HttpClientRequest.bearerToken(request, token)),
        ),
      ),
    );
  }),
).pipe(Layer.provide(FetchHttpClient.layer));

export const ApiLayer = ApiClient.DefaultWithoutDependencies.pipe(
  Layer.provide(AuthenticatedHttpClient),
  Layer.provideMerge(AppRuntime.Default),
);
