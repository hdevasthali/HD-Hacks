import { Config, Effect, Layer, Logger, LogLevel } from 'effect';

import { NodeEnvConfig } from './config';

/**
 * Configuration for the log level.
 */
export const LogLevelConfig = Config.logLevel('LOG_LEVEL').pipe(Config.withDefault(LogLevel.Debug));

/**
 * Maps log inputs when structured/tagged classes and errors are logged. Ensures
 * tag is logged for neat logs.
 */
const mapTagged = Logger.mapInput((message) => {
  if (Array.isArray(message)) {
    if (message.length === 1 && message[0]._tag) {
      return [message[0]._tag, message[0]];
    }
  }
  return message;
});

/**
 * Configures the logger based on the environment and log level.
 *
 * In production, it uses a JSON logger with console logging.
 * In other environments, it uses a pretty logger.
 *
 * The logger is configured to filter log messages based on the specified log
 * level.
 *
 */
export const EnvLogger = Effect.all([LogLevelConfig, NodeEnvConfig]).pipe(
  Effect.map(([level, nodeEnv]) => {
    return Layer.mergeAll(
      Logger.minimumLogLevel(level),
      Logger.replace(
        Logger.defaultLogger,
        (nodeEnv === 'production'
          ? Logger.jsonLogger.pipe(Logger.withConsoleLog)
          : Logger.prettyLogger()
        ).pipe(mapTagged),
      ),
    );
  }),
  Layer.unwrapEffect,
);
