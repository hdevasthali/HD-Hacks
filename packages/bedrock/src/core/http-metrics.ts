import { HttpLayerRouter, HttpServerRequest, HttpServerResponse } from '@effect/platform';
import { RouteContext } from '@effect/platform/HttpRouter';
import { Clock, Effect, Metric, MetricBoundaries } from 'effect';
import type { MetricBoundaries as MetricBoundariesShape } from 'effect/MetricBoundaries';

const defaultBoundaries = MetricBoundaries.exponential({ start: 1, factor: 2, count: 15 });

/**
 * Options for the HTTP metrics middleware.
 */
export interface HttpMetricsConfig {
  /**
   * Histogram bucket boundaries for request duration (milliseconds).
   * Use `MetricBoundaries` from `effect` (e.g. `exponential`, `linear`, `fromIterable`).
   * Defaults to exponential buckets: 1, 2, 4, 8, … 16384ms.
   *
   * @example
   * ```ts
   * const ServerLive = HttpLayerRouter.serve(
   *   ExampleApiV1Live.pipe(
   *     Layer.provide(CorsMiddleware.Default),
   *     Layer.provideMerge(HttpMetricsMiddleware.fromConfig({
   *       boundaries: MetricBoundaries.fromIterable([
   *         5, 10, 25, 50, 75, 100, 250, 500, 750, 1000, 2500, 5000, 7500, 10000,
   *       ]),
   *     }).layer),
   *   ),
   * ).pipe(Layer.provide(HttpServerLayer));
   * ```
   */
  readonly boundaries: MetricBoundariesShape;
}

const httpMetricsRouterMiddleware = (config: HttpMetricsConfig) => {
  const requestsTotal = Metric.counter('http_server_requests_total', {
    incremental: true,
    description: 'Total HTTP server requests',
  });

  const requestDuration = Metric.histogram(
    'http_server_request_duration_ms',
    config.boundaries,
    'HTTP request duration in milliseconds',
  );

  return Effect.fn(function* <E, R>(
    httpEffect: Effect.Effect<
      HttpServerResponse.HttpServerResponse,
      E,
      R | HttpServerRequest.HttpServerRequest | RouteContext
    >,
  ) {
    const ctx = yield* RouteContext;
    const route = ctx.route.path;
    const request = yield* HttpServerRequest.HttpServerRequest;
    const method = request.method;
    const start = yield* Clock.currentTimeMillis;

    const response = yield* httpEffect;

    const duration = (yield* Clock.currentTimeMillis) - start;
    const status = String(response.status);

    yield* Effect.all([
      Metric.increment(requestsTotal),
      Metric.update(requestDuration, duration),
    ]).pipe(Effect.tagMetrics({ method, route, status }));

    return response;
  });
};

/**
 * HTTP metrics middleware using Effect's Metric API.
 *
 * Unmatched requests (`RouteNotFound`) never run this middleware.
 *
 * Records two metrics for every matched request:
 * - `http_server_requests_total` (counter) — tags: method, route, status
 * - `http_server_request_duration_ms` (histogram) — tags: method, route, status
 *
 * Metrics are exported through {@link ObservabilityLive}'s MetricsLayer via OTLP.
 *
 * @example
 * ```ts
 * import { HttpMetrics } from '@opengov/bedrock/server';
 *
 * const ServerLive = HttpLayerRouter.serve(
 *   AppLive.pipe(Layer.provideMerge(HttpMetricsMiddleware.Default.layer)),
 * ).pipe(Layer.provide(HttpServerLayer));
 * ```
 *
 * @example
 * ```ts
 * import { HttpMetrics } from '@opengov/bedrock/server';
 *
 * const ServerLive = HttpLayerRouter.serve(
 *   AppLive.pipe(Layer.provideMerge(HttpMetricsMiddleware.fromConfig({
 *     boundaries: MetricBoundaries.fromIterable([
 *       5, 10, 25, 50, 75, 100, 250, 500, 750, 1000, 2500, 5000, 7500, 10000,
 *     ]),
 *   }).layer)),
 * ).pipe(Layer.provide(HttpServerLayer));
 * ```
 */
const makeHttpMetricsMiddleware = (config: HttpMetricsConfig) =>
  HttpLayerRouter.middleware(httpMetricsRouterMiddleware(config));

export const HttpMetricsMiddleware = {
  fromConfig: makeHttpMetricsMiddleware,
  /**
   * HTTP metrics middleware using Effect's Metric API.
   *
   * Unmatched requests (`RouteNotFound`) never run this middleware.
   *
   * Records two metrics for every matched request:
   * - `http_server_requests_total` (counter) — tags: method, route, status
   * - `http_server_request_duration_ms` (histogram) — tags: method, route, status
   *
   * Metrics are exported through {@link ObservabilityLive}'s MetricsLayer via OTLP.
   *
   * @example
   * ```ts
   * import { HttpMetrics } from '@opengov/bedrock/server';
   *
   * const ServerLive = HttpLayerRouter.serve(
   *   AppLive.pipe(Layer.provideMerge(HttpMetricsMiddleware.Default.layer)),
   * ).pipe(Layer.provide(HttpServerLayer));
   * ```
   *
   * @example
   * ```ts
   * import { HttpMetrics } from '@opengov/bedrock/server';
   *
   * const ServerLive = HttpLayerRouter.serve(
   *   AppLive.pipe(Layer.provideMerge(HttpMetricsMiddleware.fromConfig({
   *     boundaries: MetricBoundaries.fromIterable([
   *       5, 10, 25, 50, 75, 100, 250, 500, 750, 1000, 2500, 5000, 7500, 10000,
   *     ]),
   *   }).layer)),
   * ).pipe(Layer.provide(HttpServerLayer));
   * ```
   */
  Default: makeHttpMetricsMiddleware({ boundaries: defaultBoundaries }),
};
