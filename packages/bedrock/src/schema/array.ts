import { Schema } from 'effect';

/**
 * Given a schema, returns a schema that ensures the array has at least one element.
 * If the array is empty, the schema will return an error.
 *
 * @example
 * ```ts
 * const schema = ArrayFirst(Schema.String);
 * ```
 */
export const ArrayFirst = <V extends Schema.Schema.Any>(value: V) =>
  Schema.transform(Schema.Array(value), Schema.typeSchema(value), {
    decode: (arr) => arr[0],
    encode: (a) => [a],
  });
