import { Config } from 'effect';

export const ApiConfig = Config.nested('API')(
  Config.all({
    port: Config.port('PORT').pipe(Config.withDescription('Port for the API server')),
  }),
);

export const Auth0Config = Config.nested('AUTH0')(
  Config.all({
    domain: Config.string('DOMAIN').pipe(
      Config.withDescription('Auth0 domain (e.g. login.ogintegration.us)'),
      Config.withDefault('login.ogintegration.us'),
    ),
    clientId: Config.string('CLIENT_ID').pipe(
      Config.withDescription('Auth0 client ID for the frontend SPA'),
    ),
    audience: Config.string('AUDIENCE').pipe(
      Config.withDescription('Auth0 API audience identifier'),
    ),
  }),
);
