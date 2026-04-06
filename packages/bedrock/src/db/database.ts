import { PgClient } from '@effect/sql-pg';
import { Effect } from 'effect';
import { escapeIdentifier } from 'pg';

export const dropDatabase = Effect.fn(function* (database: string) {
  const sql = yield* PgClient.PgClient;
  yield* sql.unsafe(`DROP DATABASE ${escapeIdentifier(database)}`);
});
