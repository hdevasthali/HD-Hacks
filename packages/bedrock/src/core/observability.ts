import { Metrics, Resource, Tracer } from '@effect/opentelemetry';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { NodeSDK } from '@opentelemetry/sdk-node';
import { BatchSpanProcessor } from '@opentelemetry/sdk-trace-node';
import { Config, Effect, Layer, Option } from 'effect';

import { DevToolsLive } from './devtools.js';

export const OtlpEndpointConfig = Config.string('OTEL_EXPORTER_OTLP_ENDPOINT').pipe(Config.option);

/**
 * Manages the OTEL NodeSDK.
 */
// Effect also has:
// - `NodeSDK.layer`, which unfortunately doesn't let us specify instrumentation
// - `Otpl.layer`, which also doesn't let us specify instrumentation and some
//    other config
// This is why we provide our own layer for the initialization of the `NodeSDK`.
const NodeSdkLayer = Layer.scopedDiscard(
  Effect.gen(function* () {
    const resource = yield* Resource.Resource;
    const otlpEndpoint = yield* OtlpEndpointConfig;

    const nodeSdk = yield* Effect.acquireRelease(
      Effect.try(
        () =>
          new NodeSDK({
            resource,
            spanProcessor: new BatchSpanProcessor(
              new OTLPTraceExporter(
                otlpEndpoint.pipe(
                  Option.map((endpoint) => ({ url: `${endpoint}/v1/traces` })),
                  Option.getOrUndefined,
                ),
              ),
            ),
            instrumentations: [
              getNodeAutoInstrumentations({
                '@opentelemetry/instrumentation-fs': {
                  enabled: false,
                },
              }),
            ],
          }),
      ),
      (nodeSdk) => Effect.promise(() => nodeSdk.shutdown()),
    );

    yield* Effect.try(() => nodeSdk.start());
  }),
);

export const TracingLayer = Tracer.layerGlobal.pipe(Layer.provideMerge(NodeSdkLayer));

export const MetricsLayer = OtlpEndpointConfig.pipe(
  Effect.andThen((otlpEndpoint) =>
    Metrics.layer(
      () =>
        new PeriodicExportingMetricReader({
          exporter: new OTLPMetricExporter(
            otlpEndpoint.pipe(
              Option.map((endpoint) => ({ url: `${endpoint}/v1/metrics` })),
              Option.getOrUndefined,
            ),
          ),
        }),
    ),
  ),
  Layer.unwrapEffect,
);

/**
 * Provides tracing of Effect spans as well as other auto-instrumentations, and
 * metrics delivery.
 */
const ObservabilityLayer = Layer.mergeAll(TracingLayer, MetricsLayer).pipe(
  Layer.provideMerge(Resource.layerFromEnv()),
);

/**
 * Provides tracing of Effect spans as well as other auto-instrumentations, and
 * metrics delivery.
 *
 * See https://effect.website/docs/observability/tracing/ and
 * https://effect.website/docs/observability/metrics/ for how to create and use
 * spans and metrics.
 *
 * In dev environments it also initializes the Effect DevTools server if
 * `DEVTOOLS_ENABLED` is set to `true`, which can be used with the [Effect Dev
 * Tools](https://marketplace.visualstudio.com/items?itemName=effectful-tech.effect-vscode)
 * VSCode extension.
 */
export const ObservabilityLive = DevToolsLive.pipe(
  // DevTools have to be provided before the NodeSDK. See
  // https://github.com/effect-ts/vscode-extension?tab=readme-ov-file#setup
  Layer.provideMerge(ObservabilityLayer),
);
