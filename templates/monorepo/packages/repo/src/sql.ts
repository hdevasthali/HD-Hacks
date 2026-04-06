import * as PgDrizzle from '@effect/sql-drizzle/Pg';
import { PgClient } from '@effect/sql-pg';
import { Config, Layer } from 'effect';

export const DrizzleConfig = Config.nested('DB')(
  Config.all({
    database: Config.string('DATABASE'),
    username: Config.string('USERNAME'),
    password: Config.redacted('PASSWORD').pipe(Config.orElse(() => Config.succeed(undefined))),
    host: Config.string('HOST'),
    port: Config.port('PORT').pipe(Config.withDefault(5432)),
    ssl: Config.boolean('SSL').pipe(Config.withDefault(false)),
    applicationName: Config.string('APPLICATION_NAME').pipe(
      Config.orElse(() => Config.succeed(undefined)),
    ),
  }),
);

const PgLive = PgClient.layerConfig(DrizzleConfig);

export const DrizzleLive = PgDrizzle.layerWithConfig({
  casing: 'snake_case',
});

export const SqlLive = DrizzleLive.pipe(Layer.provideMerge(PgLive));
