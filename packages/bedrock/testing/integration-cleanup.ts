/**
 * Preload script: registers a global afterAll to stop the shared Postgres
 * container.
 * Runs once at test startup. The container is started by integration-setup when
 * integration test files load; we stop it here at the end of the entire run.
 */

import { afterAll } from 'bun:test';

import { runIntegrationCleanup } from '../src/testing/integration-cleanup';

afterAll(runIntegrationCleanup, 120_000);
