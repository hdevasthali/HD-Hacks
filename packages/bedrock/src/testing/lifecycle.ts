import { PgClient } from '@effect/sql-pg';
import { Array, Effect, pipe, Schema } from 'effect';
import { escapeIdentifier } from 'pg';

/**
 * Generate a unique database name for a test file.
 * Postgres database names must be lowercase alphanumeric + underscore.
 */
export const makeUniqueDbName = (testFileName?: string) => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  const sanitizedFileName =
    testFileName
      ?.toLowerCase()
      .replace(/[^a-z0-9]/g, '_')
      .substring(0, 20) || 'test';
  return `test_${sanitizedFileName}_${timestamp}_${random}`;
};

const TablesSchema = Schema.Struct({
  tablename: Schema.String,
}).pipe(Schema.Array);

/**
 * Clean all tables in the database (fast cleanup between tests within same file)
 *
 * @param databaseName - The database to clean. If not provided, uses default from container.
 */
export const cleanDatabase = Effect.fn(function* () {
  const sql = yield* PgClient.PgClient;

  // Get all tables except migrations
  const tables = yield* sql`
      SELECT tablename FROM pg_tables
      WHERE schemaname = 'public'
      AND tablename != '__drizzle_migrations'
    `.pipe(
    Effect.andThen(Schema.decodeUnknown(TablesSchema)),
    Effect.andThen((rows) =>
      pipe(
        rows,
        Array.map((row) => escapeIdentifier(row.tablename)),
        Array.join(', '),
      ),
    ),
  );

  if (tables) {
    yield* sql.unsafe(`TRUNCATE TABLE ${tables} CASCADE`);
  }
});
