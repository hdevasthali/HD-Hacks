import type {} from './globals.d.ts';
import { createPgContainerUnsafe, PgContainerRemote } from './pg-container';

/**
 * Integration test setup logic (no test runner deps).
 * Use `runIntegrationSetup()` in a beforeAll hook.
 *
 * @example
 * ```ts
 * import { beforeAll } from 'bun:test';
 * import { runIntegrationSetup } from '@opengov/bedrock/testing/integration-setup';
 *
 * beforeAll(runIntegrationSetup, 120_000);
 * ```
 */
export const integrationSetup = (image: string) =>
  PgContainerRemote.setup(
    async () => {
      const c = await createPgContainerUnsafe(image);
      globalThis.__PG_CONTAINER_RAW__ = c;
      return c;
    },
    { global: true },
  ).beforeAll;
