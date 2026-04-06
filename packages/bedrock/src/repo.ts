import { PgDrizzle } from '@effect/sql-drizzle/Pg';
import type { Any } from '@effect/sql/Model';
import { type InferSelectModel, eq } from 'drizzle-orm';
import type { PgTableWithColumns } from 'drizzle-orm/pg-core';
import { Effect, Option, Schema } from 'effect';

import { ArrayFirst } from './schema/array';

// This is inspired by `Model.makeRepository` from `@effect/sql`, but uses
// Drizzle under the hood.
// We _could_ potentially just use `Model.makeRepository` internally, especially
// if we do check the type compatibility between the model and the drizzle
// schema.
/**
 * @returns an object with typical methods to interact with a table.
 *
 * Important: an error expecting 3 arguments means the given model and the given
 * table are not compatible.
 */
export const makeRepository = <
  S extends Any,
  // oxlint-disable-next-line typescript/no-explicit-any
  D extends PgTableWithColumns<any>,
  Id extends keyof S['Type'] & keyof S['update']['Type'] & keyof S['fields'] & string,
>(
  /** The Effect Sql Model */
  Model: S,
  /** The Drizzle table */
  drizzleSchema: D,
  options: {
    readonly spanPrefix: string;
    readonly idColumn: Id;
  },
  ..._proof: [Schema.Schema.Encoded<S>] extends [InferSelectModel<D>]
    ? [InferSelectModel<D>] extends [Schema.Schema.Encoded<S>]
      ? []
      : never
    : never
) =>
  Effect.gen(function* () {
    const drizzle = yield* PgDrizzle;

    const insert = (
      insert: S['insert']['Type'],
    ): Effect.Effect<S['Type'], never, S['Context'] | S['insert']['Context']> =>
      drizzle
        .insert(drizzleSchema)
        .values(insert)
        .returning()
        .pipe(
          Effect.flatMap(Schema.decodeUnknown(ArrayFirst(Model))),
          Effect.orDie,
          Effect.withSpan(`${options.spanPrefix}.insert`, {
            captureStackTrace: false,
            attributes: { insert },
          }),
        );

    const insertVoid = (
      insert: S['insert']['Type'],
    ): Effect.Effect<void, never, S['Context'] | S['insert']['Context']> =>
      drizzle
        .insert(drizzleSchema)
        .values(insert)
        .pipe(
          Effect.orDie,
          Effect.withSpan(`${options.spanPrefix}.insertVoid`, {
            captureStackTrace: false,
            attributes: { insert },
          }),
        );

    const update = (
      update: S['update']['Type'],
    ): Effect.Effect<S['Type'], never, S['Context'] | S['update']['Context']> =>
      drizzle
        .update(drizzleSchema)
        .set(update)
        .where(eq(drizzleSchema[options.idColumn], update[options.idColumn]))
        .returning()
        .pipe(
          Effect.flatMap(Schema.decodeUnknown(ArrayFirst(Model))),
          Effect.orDie,
          Effect.withSpan(`${options.spanPrefix}.update`, {
            captureStackTrace: false,
            attributes: { update },
          }),
        );

    const updateVoid = (
      update: S['update']['Type'],
    ): Effect.Effect<void, never, S['Context'] | S['update']['Context']> =>
      drizzle
        .update(drizzleSchema)
        .set(update)
        .where(eq(drizzleSchema[options.idColumn], update[options.idColumn]))
        .pipe(
          Effect.orDie,
          Effect.withSpan(`${options.spanPrefix}.updateVoid`, {
            captureStackTrace: false,
            attributes: { update },
          }),
        );

    const findById = (
      id: Schema.Schema.Type<S['fields'][Id]>,
    ): Effect.Effect<
      Option.Option<S['Type']>,
      never,
      S['Context'] | Schema.Schema.Context<S['fields'][Id]>
    > =>
      drizzle
        .select()
        // Not much of an alternative to `any` here, but reasonable trade-off
        // oxlint-disable-next-line typescript/no-explicit-any
        .from(drizzleSchema as any)
        .where(eq(drizzleSchema[options.idColumn], id))
        .limit(1)
        .pipe(
          Effect.map(([x]) => Option.fromNullable(x)),
          Effect.andThen(Effect.transposeMapOption(Schema.decodeUnknown(Model))),
          Effect.orDie,
          Effect.withSpan(`${options.spanPrefix}.findById`, {
            captureStackTrace: false,
            attributes: { id },
          }),
        );

    const delete_ = (
      id: Schema.Schema.Type<S['fields'][Id]>,
    ): Effect.Effect<void, never, Schema.Schema.Context<S['fields'][Id]>> =>
      drizzle
        .delete(drizzleSchema)
        .where(eq(drizzleSchema[options.idColumn], id))
        .pipe(
          Effect.orDie,
          Effect.withSpan(`${options.spanPrefix}.delete`, {
            captureStackTrace: false,
            attributes: { id },
          }),
        );

    return {
      insert,
      insertVoid,
      update,
      updateVoid,
      findById,
      delete: delete_,
    } as const;
  });
