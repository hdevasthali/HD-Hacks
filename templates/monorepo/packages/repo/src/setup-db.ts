import { Statement } from '@effect/sql';
import { PgClient } from '@effect/sql-pg';
import { Context, Effect, Redacted, Schema } from 'effect';

export class PgAdminClient extends Context.Tag('setup-db/PgAdminClient')<
  PgAdminClient,
  PgClient.PgClient
>() {}

export class PgAppClient extends Context.Tag('setup-db/PgAppClient')<
  PgAppClient,
  PgClient.PgClient
>() {}

// Set up database.
// Useful when working on features in parallel (e.g. git worktrees), as each
// instance can have its own database in the same db server.

// The behavior of this script should be kept in sync with the setup-db.sh
// script.

// PostgreSQL escaping utilities using Effect SQL's Statement module
// defaultEscape already wraps the string with the escape character, so we just
// use it directly
const escapeIdentifier = Statement.defaultEscape('"');
const escapeStringLiteral = Statement.defaultEscape("'");

export const SetupDetails = Schema.Struct({
  database: Schema.String,
  username: Schema.String,
  password: Schema.Redacted(Schema.String).pipe(Schema.optional),
});

export type SetupDetails = typeof SetupDetails.Type;

const createDbAndUser = (dbConfig: SetupDetails) =>
  Effect.gen(function* () {
    const sql = yield* PgAdminClient;

    // Create database
    const [dbExists] = yield* sql`SELECT 1 FROM pg_database WHERE datname = ${dbConfig.database}`;
    if (!dbExists) {
      yield* Effect.log(`Creating database: ${dbConfig.database}`);
      const dbName = escapeIdentifier(dbConfig.database);
      yield* sql
        .unsafe(`CREATE DATABASE ${dbName}`)
        .pipe(
          Effect.tapError((error) =>
            Effect.logError(`Failed to create database ${dbConfig.database}: ${error}`),
          ),
        );
    } else {
      yield* Effect.log(`Database ${dbConfig.database} already exists`);
    }

    // Create user
    const [userExists] = yield* sql`SELECT 1 FROM pg_user WHERE usename = ${dbConfig.username}`;
    if (!userExists) {
      yield* Effect.log(`Creating user: ${dbConfig.username}`);
      const userName = escapeIdentifier(dbConfig.username);
      const passwordClause = dbConfig.password
        ? `WITH PASSWORD ${escapeStringLiteral(Redacted.value(dbConfig.password))}`
        : '';
      yield* sql
        .unsafe(`CREATE USER ${userName} ${passwordClause}`)
        .pipe(
          Effect.tapError((error) =>
            Effect.logError(`Failed to create user ${dbConfig.username}: ${error}`),
          ),
        );
    } else {
      yield* Effect.log(`User ${dbConfig.username} already exists`);
    }
  });

const grantDatabasePrivileges = (dbConfig: Pick<SetupDetails, 'database' | 'username'>) =>
  Effect.gen(function* () {
    const sql = yield* PgAdminClient;
    const userName = escapeIdentifier(dbConfig.username);
    const dbName = escapeIdentifier(dbConfig.database);
    yield* sql
      .unsafe(`GRANT ALL PRIVILEGES ON DATABASE ${dbName} TO ${userName}`)
      .pipe(
        Effect.tapError((error) =>
          Effect.logError(`Failed to grant database privileges: ${error}`),
        ),
      );
    yield* Effect.log(`Granted CONNECT and CREATE privileges to user ${dbConfig.username}`);
  });

const grantSchemaPrivileges = (dbConfig: Pick<SetupDetails, 'username'>) =>
  Effect.gen(function* () {
    const sql = yield* PgAdminClient;
    const userName = escapeIdentifier(dbConfig.username);
    yield* sql
      .unsafe(`GRANT ALL ON SCHEMA public TO ${userName}`)
      .pipe(
        Effect.tapError((error) =>
          Effect.logError(
            `Failed to grant schema privileges to user ${dbConfig.username}: ${error}`,
          ),
        ),
      );
    yield* Effect.log(`Granted schema privileges to user ${dbConfig.username}`);
  });

export const setupDb = Effect.fn(function* (setupDetails: SetupDetails) {
  yield* createDbAndUser(setupDetails);
  yield* grantDatabasePrivileges(setupDetails);
  yield* grantSchemaPrivileges(setupDetails);
});

/**
 * Grant the app user SELECT/INSERT/UPDATE/DELETE on all existing tables and
 * set default privileges so future tables are also accessible. Must run
 * **after** migrations (which create the tables) using the admin client (table
 * owner).
 */
export const grantTablePrivileges = (dbConfig: Pick<SetupDetails, 'username'>) =>
  Effect.gen(function* () {
    const sql = yield* PgAdminClient;
    const userName = escapeIdentifier(dbConfig.username);
    yield* sql
      .unsafe(`GRANT ALL ON ALL TABLES IN SCHEMA public TO ${userName}`)
      .pipe(
        Effect.tapError((error) =>
          Effect.logError(
            `Failed to grant table privileges to user ${dbConfig.username}: ${error}`,
          ),
        ),
      );
    yield* sql
      .unsafe(`ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO ${userName}`)
      .pipe(
        Effect.tapError((error) =>
          Effect.logError(
            `Failed to set default table privileges for user ${dbConfig.username}: ${error}`,
          ),
        ),
      );
    yield* Effect.log(`Granted table privileges to user ${dbConfig.username}`);
  });
