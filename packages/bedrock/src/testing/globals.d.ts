import type { PgClient } from '@effect/sql-pg';
import type { StartedPostgreSqlContainer } from '@testcontainers/postgresql';

declare global {
  /**
   * The raw container instance for the global test container.
   */
  var __PG_CONTAINER_RAW__: StartedPostgreSqlContainer | undefined;
  /**
   * The client config for the global test container.
   */
  var __PG_CONTAINER_CLIENT_CONFIG__: PgClient.PgClientConfig | undefined;
}
