import { HttpApiError, HttpApiSchema } from '@effect/platform';
import { Cause, ConfigError, Effect, Option, Predicate, Schema } from 'effect';
import { ParseError } from 'effect/ParseResult';

/**
 * Handles common errors in services, mapping them to common HTTP API errors
 * that don't leak internal details.
 */
export const withBaseErrorHandlers = <A, E, R>(
  effect: Effect.Effect<A, E | ParseError | ConfigError.ConfigError, R>,
) =>
  effect.pipe(
    // TODO: would be nice to use tags
    Effect.catchIf(
      (e) => e instanceof ParseError,
      (error) => HttpApiError.HttpApiDecodeError.refailParseError(error),
    ),
    Effect.catchIf(ConfigError.isConfigError, (error) =>
      Effect.fail(new InfrastructureError({ message: 'Config error', cause: Cause.fail(error) })),
    ),
  );

/**
 * Not Authenticated Error (401)
 */
export class UnauthenticatedError extends Schema.TaggedError<UnauthenticatedError>()(
  'UnauthenticatedError',
  {
    message: Schema.String,
  },
  HttpApiSchema.annotations({
    status: 401,
  }),
) {}

/**
 * Authorization Failure Error (403)
 */
export class UnauthorizedError extends Schema.TaggedError<UnauthorizedError>()(
  'UnauthorizedError',
  {
    message: Schema.String,
  },
  HttpApiSchema.annotations({
    status: 403,
  }),
) {}

/**
 * Domain/Business logic errors (400) - operation failed due to business rules
 */
export class DomainError extends Schema.TaggedError<DomainError>()(
  'DomainError',
  {
    message: Schema.String,
  },
  HttpApiSchema.annotations({
    status: 400,
  }),
) {}

/**
 * Resource not found errors (404)
 */
export class NotFoundError extends Schema.TaggedError<NotFoundError>()(
  'NotFoundError',
  {
    message: Schema.String,
  },
  HttpApiSchema.annotations({
    status: 404,
  }),
) {}

/**
 * Options for `nonEncodable`.
 */
export interface NonEncodableOptions {
  /**
   * If `true`, makes the decoded version optional. If `false` or not provided, the decoded version is required.
   * @default false
   */
  readonly optional?: boolean;
}

/**
 * A schema that excludes a field from encoding entirely (not just sets it to undefined).
 * The field will be completely absent from the encoded output.
 *
 * Uses a PropertySignature transformation that:
 * - On encode: always returns `Option.none()` to exclude the field
 * - On decode: the field will be missing, so we can't decode it (this is expected for non-encodable fields)
 *
 * @example
 * ```ts
 * // Required field
 * Schema.Struct({
 *   message: Schema.String,
 *   cause: nonEncodable(Schema.Cause({ error: Schema.Any, defect: Schema.Any })),
 * })
 *
 * // Optional field
 * Schema.Struct({
 *   message: Schema.String,
 *   cause: nonEncodable(Schema.Unknown, { optional: true }),
 * })
 * ```
 */
export function nonEncodable<S extends Schema.Schema.Any>(
  s: S,
  options: { readonly optional: true },
): Schema.PropertySignature<
  '?:',
  Schema.Schema.Type<S> | undefined,
  never,
  '?:',
  undefined,
  false,
  Schema.Schema.Context<S>
>;
export function nonEncodable<S extends Schema.Schema.Any>(
  s: S,
  options?: { readonly optional?: false } | undefined,
): Schema.PropertySignature<
  ':',
  Schema.Schema.Type<S>,
  never,
  '?:',
  undefined,
  false,
  Schema.Schema.Context<S>
>;
export function nonEncodable<S extends Schema.Schema.Any>(
  s: S,
  options?: NonEncodableOptions,
): Schema.PropertySignature<
  '?:' | ':',
  Schema.Schema.Type<S> | (Schema.Schema.Type<S> | undefined),
  never,
  '?:',
  undefined,
  false,
  Schema.Schema.Context<S>
> {
  if (options?.optional) {
    // Optional version: use optionalToOptional
    return Schema.optionalToOptional(Schema.UndefinedOr(s), Schema.Undefined, {
      decode: (o) => Option.filter(o, Predicate.isNotUndefined),
      encode: () => Option.none(),
    });
  } else {
    // Required version: use PropertySignatureTransformation directly
    return Schema.makePropertySignature(
      new Schema.PropertySignatureTransformation(
        // From: encoded side (optional undefined) - what comes from JSON
        new Schema.FromPropertySignature(Schema.Undefined.ast, true, true, {}, undefined),
        // To: type side (required, the actual schema) - what the TypeScript type is
        // This validates the type value during encoding
        new Schema.ToPropertySignature(s.ast, false, true, {}, undefined),
        // Decode: encoded -> type
        // Field won't exist in encoded input, so decode receives Option.none()
        // Return Option.none() to indicate field is missing
        (_o) => Option.none(),
        // Encode: type -> encoded
        // Receive Option<Type>, always return Option.none() to exclude the field
        (_o) => Option.none(),
      ),
    );
  }
}

/**
 * Infrastructure errors (500) - database, external services, etc.
 */
export class InfrastructureError extends Schema.TaggedError<InfrastructureError>()(
  'InfrastructureError',
  {
    message: Schema.String,
    cause: nonEncodable(
      Schema.Cause({
        error: Schema.Any,
        defect: Schema.Any,
      }),
    ),
  },
  HttpApiSchema.annotations({
    status: 500,
  }),
) {
  static readonly fromCause =
    <C>(message: string) =>
    (cause: Cause.Cause<C>) =>
      InfrastructureError.make({
        message,
        cause,
      });
}
