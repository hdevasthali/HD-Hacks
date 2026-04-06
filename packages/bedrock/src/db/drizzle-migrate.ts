import { PgClient } from '@effect/sql-pg';
import { drizzle as drizzleProxy } from 'drizzle-orm/pg-proxy';
import { migrate as drizzleMigrate } from 'drizzle-orm/pg-proxy/migrator';
import { Config, Effect, Runtime } from 'effect';

export const DrizzleMigrateConfig = Config.nested('DB')(
  Config.all({
    migrationsFolder: Config.string('MIGRATIONS_FOLDER').pipe(
      Config.withDefault('./drizzle'),
      Config.withDescription('The folder containing the migrations. E.g. ./drizzle'),
    ),
    migrationsTable: Config.string('MIGRATIONS_TABLE').pipe(
      Config.withDefault('__drizzle_migrations'),
      Config.withDescription('The table name to use for the migrations. E.g. __drizzle_migrations'),
    ),
    migrationsSchema: Config.string('MIGRATIONS_SCHEMA').pipe(
      Config.withDefault('public'),
      Config.withDescription('The schema to use for the migrations. E.g. public'),
    ),
  }),
);

/**
 * Runs drizzle migrations against a given database.
 *
 * @param migrationConfig - The configuration for the migrations.
 * @returns An effect that runs the migrations.
 */
export const migrate = (
  /**
   * The configuration for the database client. You may use the exported
   * `DrizzleConfig` config or create your own with equivalent types.
   */
  migrationConfig: Config.Config.Success<typeof DrizzleMigrateConfig>,
) =>
  Effect.gen(function* () {
    // We can't use `PgDrizzle` directly even though in theory it matches the
    // type expected by `drizzleMigrate`... because in reality it doesn't return
    // a rows as the drizzle migrate function expects, but a `Result` object.
    //
    // Another alternative approach would be to create a `new Client` and use
    // `migrate` from `drizzle-orm/node-postgres/migrator`. This would be
    // cleaner, but would require adding `@types/pg` as a dependency _and_
    // wouldn't use the normal layer that Effect sets up for us.
    const client = yield* PgClient.PgClient;
    const runtime = yield* Effect.runtime();
    const clientNoTransforms = client.withoutTransforms();

    const db = yield* Effect.sync(() =>
      drizzleProxy((sql, params) =>
        Runtime.runPromise(
          runtime,
          clientNoTransforms.unsafe(sql, params).withoutTransform.pipe(
            Effect.map((rows) => ({
              // Type it as mutable
              rows: rows as Array<(typeof rows)[number]>,
            })),
          ),
        ),
      ),
    );

    yield* Effect.promise(() =>
      drizzleMigrate(
        db,
        async (queries) => {
          // Execute DDL directly via PgClient instead of round-tripping
          // through the drizzle proxy (db.execute(sql.raw(q))). The proxy
          // mangles complex SQL such as CREATE POLICY with subqueries.
          for (const query of queries) {
            await Runtime.runPromise(runtime, clientNoTransforms.unsafe(query).raw);
          }
        },
        migrationConfig,
      ),
    );
  });
