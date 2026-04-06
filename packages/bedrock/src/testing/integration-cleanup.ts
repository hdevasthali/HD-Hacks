/**
 * Integration test cleanup logic (no test runner deps).
 * Use `runIntegrationCleanup()` in an afterAll hook.
 * 
 * @example
 * ```ts
 * import { afterAll } from 'bun:test';
 * import { runIntegrationCleanup } from '@opengov/bedrock/testing/integration-cleanup';
 * 
 * afterAll(runIntegrationCleanup, 120_000);
```
 */
export async function runIntegrationCleanup(): Promise<void> {
  await globalThis.__PG_CONTAINER_RAW__?.stop();
}
