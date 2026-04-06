import { Arbitrary, FastCheck, Function, Iterable, pipe, Schema } from 'effect';

/**
 * Samples a single value from a schema.
 *
 * Hint: you can customize the arbitrary generation in your schemas. See
 * https://effect.website/docs/schema/arbitrary/
 *
 * @param schema - The schema to sample from.
 * @param overrides - Optional overrides to apply to the sampled value.
 * @returns The sampled value, with the overrides applied.
 */
export const sampleOne = <A, I, R>(
  schema: Schema.Schema<A, I, R>,
  overrides?: Partial<A> | ((generated: A) => Partial<A>),
) =>
  pipe(Iterable.unsafeHead(FastCheck.sample(Arbitrary.make(schema), 1)), (value) =>
    overrides
      ? { ...value, ...(Function.isFunction(overrides) ? overrides(value) : overrides) }
      : value,
  );
