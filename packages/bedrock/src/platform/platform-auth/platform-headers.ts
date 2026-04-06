import { Redacted, Schema } from 'effect';

const NonEmptyTrimString = Schema.Trim.pipe(Schema.nonEmptyString());

const TOKEN_TOKEN_PREFIX = 'Token token=';

/**
 * Schema for the Authorization header value that contains a token with the
 * prefix `Token token=`.
 *
 * @example
 * ```ts
 * const [_prefix, key] = Schema.decodeSync(AuthTokenTokenSchema)('Token token=foo');
 * console.log(Redacted.value(key));
 * // "foo"
 * ```
 *
 * @example
 * ```ts
 * const headerValue = AuthTokenTokenSchema.make(Redacted.make('foo'));
 * // 'Token token=foo'
 * ```
 *
 * @deprecated Use {@link AuthorizationApiKeySchema} instead.
 */
export const AuthTokenTokenSchema = Object.assign(
  Schema.TemplateLiteralParser(TOKEN_TOKEN_PREFIX, Schema.Redacted(NonEmptyTrimString)),
  {
    make: (key: Redacted.Redacted) => `${TOKEN_TOKEN_PREFIX}${Redacted.value(key)}` as const,
  },
);

const TOKEN_PREFIX = 'Token ';

/**
 * Schema for the Authorization header value that contains a token with the
 * prefix `Token `.
 *
 * @example
 * ```ts
 * const [_prefix, key] = Schema.decodeSync(AuthTokenSchema)('Token foo');
 * console.log(Redacted.value(key));
 * // "foo"
 * ```
 *
 * @example
 * ```ts
 * const headerValue = AuthTokenSchema.make(Redacted.make('foo'));
 * // 'Token foo'
 * ```
 */
export const AuthTokenSchema = Object.assign(
  Schema.TemplateLiteralParser(TOKEN_PREFIX, Schema.Redacted(NonEmptyTrimString)),
  {
    make: (key: Redacted.Redacted) => `${TOKEN_PREFIX}${Redacted.value(key)}` as const,
  },
);

/**
 * Schema for the Authorization header value that contains a API key.
 *
 * Supports both `Token token=<API_KEY>` and `Token <API_KEY>` formats.
 *
 * @example
 * ```ts
 * const [_prefix, key] = Schema.decodeSync(AuthorizationApiKeySchema)('Token token=foo');
 * console.log(Redacted.value(key));
 * // "foo"
 *
 * const [_prefix, key] = Schema.decodeSync(AuthorizationApiKeySchema)('Token foo');
 * console.log(Redacted.value(key));
 * // "foo"
 * ```
 *
 * @example
 * ```ts
 * const headerValue = AuthorizationApiKeySchema.make(Redacted.make('foo'));
 * // 'Token foo'
 * ```
 */
export const AuthorizationApiKeySchema = Object.assign(
  Schema.Union(
    // Order matters here!
    AuthTokenTokenSchema,
    AuthTokenSchema,
  ),
  {
    make: AuthTokenSchema.make,
  },
);
