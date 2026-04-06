import { Schema } from 'effect';

/**
 * Trims a nullable string; if the trimmed value is empty, it becomes `null`.
 *
 * This variant **expects the origin to be nullable** and **preserves null on
 * encode** (i.e. it never converts `null` into an empty string).
 *
 * Use this when the underlying storage / API model is truly nullable and you
 * want to keep it that way end-to-end.
 *
 * You can apply any "string-only" filters (e.g. `Schema.maxLength(n)`,
 * `Schema.pattern(...)`, etc.) to the **final trimmed string**.
 *
 * The filters are applied only when the post-trim value is a `string` (i.e. not
 * `null`).
 *
 * @example
 * ```ts
 * const TrimEmptyToNullMax10 = TrimEmptyToNull(Schema.String.pipe(Schema.maxLength(10)));
 *
 * Schema.decodeSync(TrimEmptyToNullMax10)('   hello   ');
 * // 'hello'
 *
 * Schema.decodeSync(TrimEmptyToNullMax10)(null);
 * // null
 *
 * Schema.decodeSync(TrimEmptyToNullMax10)('   ');
 * // null
 *
 * Schema.decodeSync(TrimEmptyToNullMax10)('   this is definitely too long   ');
 * // error (maxLength is evaluated on the trimmed string)
 * ```
 */
export const TrimNullableToNull = <R>(stringSchema: Schema.Schema<string, string, R>) =>
  Schema.transform(
    Schema.NullOr(Schema.Trim),
    Schema.NullOr(stringSchema.pipe(Schema.trimmed(), Schema.nonEmptyString())),
    {
      decode: (input) => (input === null || input === '' ? null : input),
      encode: (input) => input,
    },
  );

export const TrimToNull = <R>(stringSchema: Schema.Schema<string, string, R>) =>
  Schema.transform(
    Schema.Trim,
    Schema.NullOr(stringSchema.pipe(Schema.trimmed(), Schema.nonEmptyString())),
    {
      decode: (input) => (input === null || input === '' ? null : input),
      encode: (input) => (input === null ? '' : input),
    },
  );

/**
 * Requires a string to be non-empty after trimming.
 *
 * @example
 * ```ts
 * const decoded = Schema.decodeSync(NonEmptyTrim)('  foo  ');
 * // 'foo'
 *
 * const decoded = Schema.decodeSync(NonEmptyTrim)('  ');
 * // error
 * ```
 */
export const NonEmptyTrim = Schema.Trim.pipe(Schema.nonEmptyString());
