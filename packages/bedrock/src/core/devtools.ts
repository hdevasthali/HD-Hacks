import { DevTools } from '@effect/experimental';
import { Config, Effect, Layer } from 'effect';

export const DevToolsConfig = Config.nested('DEVTOOLS')(
  Config.all({
    enabled: Config.boolean('ENABLED').pipe(
      Config.withDefault(false),
      Config.withDescription('Whether to enable dev tools'),
    ),
  }),
);

/**
 * A layer that provides the dev tools live server.
 *
 * Can be used with
 * https://marketplace.visualstudio.com/items?itemName=effectful-tech.effect-vscode
 */
export const DevToolsLive = Layer.unwrapEffect(
  Effect.gen(function* () {
    const { enabled } = yield* DevToolsConfig;
    if (!enabled) return Layer.empty;
    return DevTools.layerWebSocket();
  }),
);
