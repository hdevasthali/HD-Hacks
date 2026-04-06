import { PgDrizzle } from '@effect/sql-drizzle/Pg';
import { Effect, Schema } from 'effect';

import { makeRepository } from '@opengov/bedrock/server';
import { TodoModel } from '@opengov/template-monorepo-domain';

import { todo } from './schema.js';

const REPO_NAME = 'TodoRepo';

// Learning notes: Repos are the bridge between domain logic and the database.
//
// Use `makeRepository` from `@opengov/bedrock`, as it will not only produce
// some of the typical CRUD methods, but it will also ensure that your model
// definition and the drizzle schema are type-compatible.
//
// It is common for repos to have additional methods for non-CRUD operations or
// for more optimized queries.
//
// Generally, repo methods should not fail (the error type in the returned
// Effect should be `never`), as actual runtime issues should be considered
// infrastructure problems—unrecoverable. Use `Effect.orDie` to convert any
// runtime errors to unrecoverable failures.
//
// Tips:
// - Use `PgDrizzle` to get an Effect-compatible Drizzle client. You can use it
//   pretty much as a normal Drizzle client... except that it returns an
//   Effect.
export class TodoRepo extends Effect.Service<TodoRepo>()(REPO_NAME, {
  effect: Effect.gen(function* () {
    const repo = yield* makeRepository(TodoModel, todo, {
      spanPrefix: REPO_NAME,
      idColumn: 'id',
    });

    const drizzle = yield* PgDrizzle;

    const findMany = () =>
      drizzle
        .select()
        .from(todo)
        .pipe(
          Effect.flatMap(Schema.decode(Schema.Array(TodoModel))),
          Effect.orDie,
          Effect.withSpan(`${REPO_NAME}.findMany`, {
            captureStackTrace: false,
          }),
        );

    return {
      ...repo,
      findMany,
    };
  }),
}) {}
