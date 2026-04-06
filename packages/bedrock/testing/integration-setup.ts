/**
 * Integration test setup
 * Import this at the top of each *.integration.test.ts file.
 *
 * Cleanup should be set up for the entire test suite in a preload script.
 * See `./integration-cleanup.ts`.
 */
import { beforeAll } from 'bun:test';

import { integrationSetup } from '../src/testing/integration-setup';

beforeAll(integrationSetup('postgres:18-alpine'), 120_000);
