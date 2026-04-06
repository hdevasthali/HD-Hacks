import {
  HttpLayerRouter,
  HttpServerError,
  HttpServerRequest,
  HttpServerResponse,
} from '@effect/platform';
import { describe, expect, it } from 'bun:test';
import { Effect, Either, Layer, ManagedRuntime, Metric, MetricLabel, TestContext } from 'effect';

import { HttpMetricsMiddleware } from './http-metrics';

const testRuntime = ManagedRuntime.make(TestContext.TestContext);

const counterFor = (tags: Record<string, string>) =>
  Metric.counter('http_server_requests_total', {
    incremental: true,
    description: 'Total HTTP server requests',
  }).pipe(Metric.taggedWithLabels(Object.entries(tags).map(([k, v]) => MetricLabel.make(k, v))));

const readCount = (tags: Record<string, string>) =>
  Metric.value(counterFor(tags)).pipe(Effect.map((s) => s.count));

const HttpAppLayerTest = Layer.mergeAll(
  HttpLayerRouter.add('GET', '/health', HttpServerResponse.json({ status: 'ok' })),
  HttpLayerRouter.add('GET', '/v1/payments/:paymentId/detail', HttpServerResponse.text('ok')),
  HttpLayerRouter.add('GET', '/search', HttpServerResponse.text('ok')),
).pipe(Layer.provideMerge(HttpMetricsMiddleware.Default.layer));

describe('HttpMetricsMiddleware', () => {
  it('records route patterns from real HttpLayerRouter + RouteContext (asHttpEffect)', () =>
    Effect.gen(function* () {
      const serve = yield* HttpLayerRouter.toHttpEffect(HttpAppLayerTest);

      const dispatch = (url: string, method = 'GET') =>
        serve.pipe(
          Effect.provideService(
            HttpServerRequest.HttpServerRequest,
            HttpServerRequest.fromWeb(new Request(url, { method })),
          ),
        );

      const healthTags = { method: 'GET', route: '/health', status: '200' };
      const payTags = {
        method: 'GET',
        route: '/v1/payments/:paymentId/detail',
        status: '200',
      };
      const searchTags = { method: 'GET', route: '/search', status: '200' };

      const h0 = yield* readCount(healthTags);
      const p0 = yield* readCount(payTags);
      const s0 = yield* readCount(searchTags);

      const r1 = yield* dispatch('http://localhost/health');
      expect(r1.status).toBe(200);
      expect(yield* readCount(healthTags)).toBe(h0 + 1);
      expect(yield* readCount(payTags)).toBe(p0);
      expect(yield* readCount(searchTags)).toBe(s0);

      const r2 = yield* dispatch(
        'http://localhost/v1/payments/550e8400-e29b-41d4-a716-446655440000/detail',
      );
      expect(r2.status).toBe(200);
      expect(yield* readCount(payTags)).toBe(p0 + 1);
      expect(yield* readCount(healthTags)).toBe(h0 + 1);
      expect(yield* readCount(searchTags)).toBe(s0);

      const r3 = yield* dispatch('http://localhost/search?q=1');
      expect(r3.status).toBe(200);
      expect(yield* readCount(searchTags)).toBe(s0 + 1);
      expect(yield* readCount(healthTags)).toBe(h0 + 1);
      expect(yield* readCount(payTags)).toBe(p0 + 1);

      const hAfter = yield* readCount(healthTags);
      const nf = yield* dispatch('http://localhost/no-such-route').pipe(Effect.either);
      expect(Either.isLeft(nf)).toBe(true);
      if (Either.isLeft(nf)) {
        expect(nf.left).toBeInstanceOf(HttpServerError.RouteNotFound);
      }
      expect(yield* readCount(healthTags)).toBe(hAfter);
    }).pipe(Effect.scoped, testRuntime.runPromise));
});
