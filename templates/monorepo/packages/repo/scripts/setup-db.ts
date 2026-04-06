import { BunRuntime } from '@effect/platform-bun';
import { PgClient } from '@effect/sql-pg';
import { Effect, Config, Layer, Redacted } from 'effect';

import { PgAdminClient, PgAppClient, setupDb } from '../src/setup-db';
import { DrizzleConfig } from '../src/sql';

// Set up database.
// Useful when working on features in parallel (e.g. git worktrees), as each
// instance can have its own database in the same db server.

// The behavior of this script should be kept in sync with the setup-db.sh
// script.

/**
 * Config for connecting to the default postgres database for admin operations.
 */
const AdminConfig = Config.nested('DB')(
  Config.all({
    username: Config.string('POSTGRES_USER').pipe(Config.withDefault('postgres')),
    password: Config.redacted('POSTGRES_PASSWORD').pipe(
      Config.withDefault(Redacted.make('postgres')),
    ),
  }).pipe(
    Config.withDescription(
      'Config for connecting to the default postgres database for admin operations',
    ),
  ),
);

/**
 * Client for connecting to the default postgres database for admin operations.
 */
const AdminClientLive = Effect.all([DrizzleConfig, AdminConfig]).pipe(
  Effect.map(([dbConfig, adminConfig]) =>
    PgClient.layer({
      host: dbConfig.host,
      port: dbConfig.port,
      database: 'postgres',
      username: adminConfig.username,
      password: adminConfig.password,
    }),
  ),
  Layer.unwrapEffect,
);

/**
 * Client for connecting to the target database to grant schema privileges.
 */
const TargetClientLive = Effect.all([DrizzleConfig, AdminConfig]).pipe(
  Effect.map(([dbConfig, adminConfig]) =>
    PgClient.layer({
      host: dbConfig.host,
      port: dbConfig.port,
      database: dbConfig.database,
      username: adminConfig.username,
      password: adminConfig.password,
    }),
  ),
  Layer.unwrapEffect,
);

const PgAdminClientLive = Layer.effect(
  PgAdminClient,
  Effect.flatMap(PgClient.PgClient, Effect.succeed),
).pipe(Layer.provide(AdminClientLive));

const PgAppClientLive = Layer.effect(
  PgAppClient,
  Effect.flatMap(PgClient.PgClient, Effect.succeed),
).pipe(Layer.provide(TargetClientLive));

const program = Effect.gen(function* () {
  const dbConfig = yield* DrizzleConfig;
  yield* Effect.log(`Setting up database: ${dbConfig.database}`);

  yield* setupDb(dbConfig).pipe(Effect.provide(Layer.merge(PgAdminClientLive, PgAppClientLive)));

  yield* Effect.log('✅ Database setup completed successfully!');
});

program.pipe(BunRuntime.runMain);
