import { Effect, Option } from 'effect';

/**
 * Utility to map an `Option.none` wrapped in an `Effect` to a failure.
 *
 * @example
 * ```ts
 * todoRepo.findById(id).pipe(
 *   mapNotFound(() => new TodoNotFoundError({ id })),
 * );
 * // Effect<Todo, TodoNotFoundError, never>
 * ```
 */
export const mapNotFound =
  <E2>(f: () => E2) =>
  <A, E, R>(self: Effect.Effect<Option.Option<A>, E, R>) =>
    Effect.flatMap(self, Option.match({ onNone: () => Effect.fail(f()), onSome: Effect.succeed }));
