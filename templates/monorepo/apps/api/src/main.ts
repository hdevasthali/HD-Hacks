import { FetchHttpClient, HttpLayerRouter } from '@effect/platform';
import { BunHttpServer, BunRuntime, BunSocket } from '@effect/platform-bun';
import { Effect, Layer } from 'effect';

import { EnvLogger } from '@opengov/bedrock';
import { CorsMiddleware, HttpMetricsMiddleware, ObservabilityLive } from '@opengov/bedrock/server';
import { SqlLive } from '@opengov/template-monorepo-repo';

import { ApiConfig } from './config.js';
import { BudgetBuilderApiV1Live } from './index.js';

const RuntimeLayer = SqlLive.pipe(
  Layer.provideMerge(ObservabilityLive),
  Layer.provideMerge(FetchHttpClient.layer),
  Layer.provideMerge(BunSocket.layerWebSocketConstructor),
  Layer.provideMerge(EnvLogger),
);

const HttpServerLayer = Effect.map(ApiConfig, (config) =>
  BunHttpServer.layer({ port: config.port }),
).pipe(Layer.unwrapEffect);

const ServerLive = HttpLayerRouter.serve(
  BudgetBuilderApiV1Live.pipe(
    Layer.provide(CorsMiddleware.Default),
    Layer.provideMerge(HttpMetricsMiddleware.Default.layer),
  ),
).pipe(Layer.provide(HttpServerLayer));

Layer.launch(ServerLive).pipe(
  Effect.provide(RuntimeLayer),
  BunRuntime.runMain({
    // The LoggerLayer uses a dual strategy: JSON logger for OTLP export and
    // pretty logger for console output, regardless of environment.
    disablePrettyLogger: true,
  }),
);
