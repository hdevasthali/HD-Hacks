import { Config } from 'effect';

export const NodeEnvConfig = Config.string('NODE_ENV').pipe(Config.withDefault('development'));

export const platformApiConfig = Config.nested('PLATFORM_API')(
  Config.all({
    host: Config.string('HOST').pipe(Config.withDescription('The host of the Platform API')),
  }),
);
