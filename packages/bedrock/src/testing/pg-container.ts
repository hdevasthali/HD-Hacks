import * as PgClient from '@effect/sql-pg/PgClient';
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { Context, Data, Effect, Layer, Option, Redacted } from 'effect';
import { Wait } from 'testcontainers';

import type {} from './globals.d.ts';

export class PgContainerError extends Data.TaggedError('PgContainerError')<{
  message: string;
  cause?: unknown;
}> {
  static readonly ContainerInit = (cause: unknown) =>
    new PgContainerError({ message: 'Container init failed', cause });
  static readonly GlobalNotSet = new PgContainerError({ message: 'Global not set' });
}

export const createPgContainerUnsafe = (image: string) =>
  new PostgreSqlContainer(image)
    .withExposedPorts(5432)
    // This might help with speed
    //   .withEnvironment({ PGDATA: '/var/lib/postgresql/data/pgdata' })
    //   .withTmpFs({ '/var/lib/postgresql/data/pgdata': 'rw' })
    .withHealthCheck({
      test: ['CMD-SHELL', 'pg_isready -U postgres'],
      interval: 1000,
      timeout: 3000,
      retries: 10,
      startPeriod: 2000,
    })
    .withWaitStrategy(Wait.forHealthCheck())
    .start();

export const createPgContainer = (image: string) =>
  Effect.tryPromise({
    try: () => createPgContainerUnsafe(image),
    catch: PgContainerError.ContainerInit,
  });

export class PgContainer extends Context.Tag('test/PgContainer')<
  PgContainer,
  StartedPostgreSqlContainer
>() {
  static layer = (image: string) =>
    Layer.scoped(
      PgContainer,
      Effect.acquireRelease(createPgContainer(image), (container) =>
        Effect.promise(() => container.stop()),
      ),
    );
}

export class PgContainerRemote extends Context.Tag('test/PgContainerRemote')<
  PgContainerRemote,
  PgClient.PgClientConfig
>() {
  static readonly fromPgContainer = (
    container: StartedPostgreSqlContainer,
  ): PgClient.PgClientConfig => ({
    url: Redacted.make(container.getConnectionUri()),
    host: container.getHost(),
    port: container.getPort(),
    database: container.getDatabase(),
    username: container.getUsername(),
    password: Redacted.make(container.getPassword()),
  });

  static readonly toAppConfig = (config: PgClient.PgClientConfig): PgClient.PgClientConfig => {
    // pg's ConnectionParameters merges URL-parsed values *over* individual
    // fields, so the URL's user/database win.  Strip it and reconstruct
    // from individual fields so username/database overrides actually apply.
    let database = config.database;
    if (config.url) {
      try {
        const parsed = new URL(Redacted.value(config.url));
        database = parsed.pathname.slice(1) || database;
      } catch {
        // fall through to config.database
      }
    }
    return {
      ...config,
      url: undefined,
      username: `${config.username}-app`,
      database,
    };
  };

  static readonly getGlobal = Effect.sync(() =>
    Option.fromNullable(globalThis.__PG_CONTAINER_CLIENT_CONFIG__),
  );

  static readonly getGlobalOrFail = this.getGlobal.pipe(
    Effect.andThen(
      Option.match({
        onNone: () => Effect.fail(PgContainerError.GlobalNotSet),
        onSome: Effect.succeed,
      }),
    ),
  );

  static readonly forDb = (database: string) =>
    this.pipe(
      Effect.andThen((clientConfig) => ({
        ...clientConfig,
        database,
      })),
    );

  static readonly forDbGlobal = (database: string) =>
    this.forDb(database).pipe(Effect.provide(this.Global));

  static readonly Global = Layer.effect(PgContainerRemote, PgContainerRemote.getGlobalOrFail);

  static readonly AdminClient = this.pipe(Effect.andThen(PgClient.layer), Layer.unwrapEffect);
  static readonly AdminClientGlobal = this.AdminClient.pipe(Layer.provideMerge(this.Global));
  static readonly AdminClientGlobalForDb = (database: string) =>
    this.forDb(database).pipe(
      Effect.andThen(PgClient.layer),
      Layer.unwrapEffect,
      Layer.provideMerge(this.Global),
    );

  static readonly AppClient = this.pipe(
    Effect.andThen(this.toAppConfig),
    Effect.andThen(PgClient.layer),
    Layer.unwrapEffect,
  );
  static readonly AppClientGlobal = this.AppClient.pipe(Layer.provideMerge(this.Global));
  static readonly AppClientGlobalForDb = (database: string) =>
    this.forDb(database).pipe(
      Effect.andThen(this.toAppConfig),
      Effect.andThen(PgClient.layer),
      Layer.unwrapEffect,
      Layer.provideMerge(this.Global),
    );

  static setup = (
    cb: () => Promise<StartedPostgreSqlContainer>,
    { global }: { global?: boolean } = {},
  ) => {
    let container: StartedPostgreSqlContainer | undefined;

    return {
      beforeAll: async () => {
        if (globalThis.__PG_CONTAINER_CLIENT_CONFIG__) return;
        container = await cb();
        if (global) {
          globalThis.__PG_CONTAINER_CLIENT_CONFIG__ = PgContainerRemote.fromPgContainer(container);
        }
      },
      afterAll: async () => {
        await container?.stop();
      },
    };
  };
}
