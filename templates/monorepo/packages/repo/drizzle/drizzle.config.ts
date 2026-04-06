import { defineConfig } from 'drizzle-kit';
import { Effect, Redacted } from 'effect';

import { DrizzleConfig } from '../src/sql';

/**
 * Drizzle config as expected by drizzle-kit.
 */
export default DrizzleConfig.pipe(Effect.andThen((dbConfig) =>
  defineConfig({
    schema: './src/schema.ts',
    out: './drizzle',
    dialect: 'postgresql',
    dbCredentials: {
      host: dbConfig.host,
      port: dbConfig.port,
      ssl: dbConfig.ssl,
      user: dbConfig.username,
      ...(dbConfig.password && { password: Redacted.value(dbConfig.password) }),
      database: dbConfig.database,
    },
  })), Effect.runSync)
