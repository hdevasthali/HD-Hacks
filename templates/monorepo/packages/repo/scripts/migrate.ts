import { BunRuntime } from '@effect/platform-bun';
import { Effect } from 'effect';

import { DrizzleMigrateConfig, migrate } from '@opengov/bedrock/server';

import { SqlLive } from '../src/sql';

const program = Effect.gen(function* () {
  yield* Effect.logInfo('Migrating database...');
  yield* migrate(yield* DrizzleMigrateConfig);
  yield* Effect.logInfo('✅ Database migrated successfully');
}).pipe(
  Effect.provide(SqlLive),
  Effect.tapError((error) => Effect.logError('Failed to migrate database:', error)),
  Effect.scoped,
  Effect.orDie,
);

program.pipe(BunRuntime.runMain);
