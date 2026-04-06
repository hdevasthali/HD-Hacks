import { FileSystem, Path } from '@effect/platform';
import { PgClient } from '@effect/sql-pg';
import { Data, Effect, Layer } from 'effect';

import { migrate, DrizzleMigrateConfig, dropDatabase } from '@opengov/bedrock/server';
import { PgContainerRemote, cleanDatabase, makeUniqueDbName } from '@opengov/bedrock/testing';

import { PgAdminClient, grantTablePrivileges, setupDb, SetupDetails } from '../src/setup-db';
import { DrizzleLive } from '../src/sql';

export class PackageRootNotFound extends Data.TaggedError('PackageRootNotFound')<{
  message?: string;
  cause?: unknown;
}> {}

const findPackageRoot = Effect.fn(
  function* (startDir: string) {
    const fs = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    let dir = startDir;
    for (;;) {
      const packageJsonPath = path.join(dir, 'package.json');
      const exists = yield* fs.exists(packageJsonPath);
      if (exists) return dir;
      const parent = path.dirname(dir);
      if (parent === dir)
        return yield* new PackageRootNotFound({ message: 'Could not find package.json' });
      dir = parent;
    }
  },
  Effect.mapError((e) =>
    e instanceof PackageRootNotFound ? e : new PackageRootNotFound({ cause: e }),
  ),
);

/**
 * Utilities for setting up the test runtime for integration tests.
 */
export const SqlTest = {
  /**
   * Creates a test layer for integration tests that use a global Postgres test
   * container.
   *
   * See the [Testing docs](../../../README.md#testing) for usage.
   */
  make: (databaseName: string) => {
    const database = makeUniqueDbName(databaseName);
    const config = PgContainerRemote.forDbGlobal(database);
    const adminLayer = Layer.fresh(DrizzleLive).pipe(
      Layer.provideMerge(PgContainerRemote.AdminClientGlobalForDb(database)),
    );
    const appLayer = DrizzleLive.pipe(
      Layer.provideMerge(PgContainerRemote.AppClientGlobalForDb(database)),
    );
    const pgAdminClientLayer = Layer.effect(PgAdminClient, PgClient.PgClient).pipe(
      Layer.provideMerge(adminLayer),
    );

    // DB setup runs as part of the layer build, before appLayer connects.
    // The finalizer drops the database when when its scope is discarded, making
    // it unnecessary to have an `afterAll` hook.
    const setupLayer = Layer.scopedDiscard(
      Effect.gen(function* () {
        const cfg = yield* config;
        const appUsername = cfg.username ? `${cfg.username}-app` : 'postgres-app';

        yield* setupDb(
          SetupDetails.make({
            database: cfg.database,
            username: appUsername,
            password: cfg.password,
          }),
        );

        const migrateConfig = yield* DrizzleMigrateConfig;
        const path = yield* Path.Path;
        const packageRoot = yield* findPackageRoot(import.meta.dir);
        const resolvedConfig = {
          ...migrateConfig,
          migrationsFolder: path.resolve(packageRoot, migrateConfig.migrationsFolder),
        };
        yield* migrate(resolvedConfig);

        yield* grantTablePrivileges({ username: appUsername });

        yield* Effect.addFinalizer(() => dropDatabase(database).pipe(Effect.orDie));
      }),
    ).pipe(Layer.provide(pgAdminClientLayer));

    const layer = appLayer.pipe(Layer.provide(setupLayer));

    return {
      layer,
      afterEach: () => cleanDatabase().pipe(Effect.provide(adminLayer)),
    };
  },
};
