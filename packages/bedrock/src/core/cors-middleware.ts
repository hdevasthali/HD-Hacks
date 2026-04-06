import { HttpLayerRouter } from '@effect/platform';
import { Config, Effect, Layer } from 'effect';

const corsNest = Config.nested('CORS');

const corsEnabledConfig = corsNest(
  Config.boolean('ENABLED').pipe(
    Config.withDescription('Enable CORS middleware'),
    Config.withDefault(false),
  ),
);

const ifEnabled = <ROut, E, RIn>(layer: Layer.Layer<ROut, E, RIn>) =>
  Effect.gen(function* () {
    const isEnabled = yield* corsEnabledConfig;
    if (!isEnabled) {
      yield* Effect.logDebug('CORS middleware is disabled');
      return Layer.empty;
    }
    return layer;
  }).pipe(Layer.unwrapEffect);

/**
 * Configuration for CORS middleware.
 */
export const corsConfig = corsNest(
  Config.all({
    allowedOrigins: Config.array(Config.string(), 'ALLOWED_ORIGINS').pipe(
      Config.withDescription(
        'List of allowed CORS origins (supports wildcards like https://*.opengov.com)',
      ),
    ),
    allowedMethods: Config.array(Config.string(), 'ALLOWED_METHODS').pipe(
      Config.withDescription('List of allowed HTTP methods'),
    ),
    allowedHeaders: Config.array(Config.string(), 'ALLOWED_HEADERS').pipe(
      Config.withDescription('List of allowed request headers'),
    ),
    credentials: Config.boolean('CREDENTIALS').pipe(
      Config.withDescription('Allow credentials in CORS requests'),
    ),
    maxAge: Config.number('MAX_AGE').pipe(
      Config.withDescription('Max age for CORS preflight cache in seconds'),
    ),
  }),
);

/**
 * Escapes regex special characters except wildcards (*).
 */
const escapeRegexExceptWildcard = (pattern: string): string => {
  return pattern.replace(/[.\\+?[\]^$(){}=!<>|:-]/g, '\\$&');
};

/**
 * Precompiled origin matcher (either exact string or RegExp).
 */
type OriginMatcher = { type: 'exact'; value: string } | { type: 'regex'; regex: RegExp };

/**
 * Compiles an origin pattern into a matcher for efficient reuse.
 */
const compileOriginPattern = (pattern: string): OriginMatcher => {
  if (pattern.includes('*')) {
    const escapedPattern = escapeRegexExceptWildcard(pattern);
    const regexPattern = escapedPattern.replace(/\*/g, '[^.]+');
    return { type: 'regex', regex: new RegExp(`^${regexPattern}$`) };
  }
  return { type: 'exact', value: pattern };
};

/**
 * Checks if an origin matches a precompiled matcher.
 */
const matchesOrigin = (origin: string, matcher: OriginMatcher): boolean => {
  return matcher.type === 'exact' ? origin === matcher.value : matcher.regex.test(origin);
};

const fromConfig = (config: Config.Config.Success<typeof corsConfig>) =>
  Effect.gen(function* () {
    yield* Effect.logDebug('CORS Configuration', config);

    // Precompile all origin patterns once
    const originMatchers = config.allowedOrigins.map(compileOriginPattern);

    return HttpLayerRouter.cors({
      allowedOrigins: (origin) => {
        return originMatchers.some((matcher) => matchesOrigin(origin, matcher));
      },
      allowedMethods: config.allowedMethods,
      allowedHeaders: config.allowedHeaders,
      credentials: config.credentials,
      maxAge: config.maxAge,
    });
  }).pipe(Layer.unwrapEffect);

/**
 * CORS middleware for Effect HTTP applications.
 *
 * @example
 * ```ts
 * // Default (uses environment config)
 * const ServerLive = ExampleApiV1Live.pipe(
 *   Layer.provideMerge(CorsMiddleware.Default),
 *   HttpLayerRouter.serve,
 *   Layer.provide(HttpServerLayer),
 * );
 * ```
 *
 * @example
 * ```ts
 * // Custom config
 * const CorsLive = CorsMiddleware.fromConfig({
 *   allowedOrigins: ['https://app.example.com'],
 *   allowedMethods: ['GET', 'POST'],
 *   allowedHeaders: ['Content-Type'],
 *   credentials: true,
 *   maxAge: 3600,
 * });
 *
 * const ServerLive = ExampleApiV1Live.pipe(
 *   Layer.provideMerge(CorsLive),
 *   HttpLayerRouter.serve,
 *   Layer.provide(HttpServerLayer),
 * );
 * ```
 *
 * Configuration via environment variables, if using
 * - CORS_ENABLED: Set to "true" to enable CORS (default: false)
 * - CORS_ALLOWED_ORIGINS: Comma-separated list (supports wildcards like https://*.opengov.com)
 * - CORS_ALLOWED_METHODS: Comma-separated list (e.g., GET,POST,PUT,DELETE,OPTIONS,PATCH)
 * - CORS_ALLOWED_HEADERS: Comma-separated list (e.g., Content-Type,Authorization,Token)
 * - CORS_CREDENTIALS: Boolean (true/false)
 * - CORS_MAX_AGE: Number in seconds (e.g., 86400)
 *
 * Wildcard patterns match single-level subdomains only:
 * - https://*.opengov.com matches https://app.opengov.com
 * - https://*.opengov.com does NOT match https://foo.bar.opengov.com
 */
export const CorsMiddleware = {
  Default: ifEnabled(corsConfig.pipe(Effect.andThen(fromConfig), Layer.unwrapEffect)),
  fromConfig,
} as const;
