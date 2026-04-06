import { Config } from 'effect';

export const PlatformApiConfig = Config.all({
  apiKey: Config.redacted('KEY').pipe(
    Config.withDescription(
      'The API key to use against OpenGov Platform APIs, typically for a service user.',
    ),
  ),
  host: Config.string('HOST').pipe(
    Config.withDescription('The host of the Platform API. E.g. controlpanel.ogintegration.us'),
  ),
}).pipe(Config.nested('PLATFORM_API'));
