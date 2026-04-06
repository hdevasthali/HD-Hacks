/**
 * Integration test setup
 * Import this at the top of each *.integration.test.ts file.
 *
 * Cleanup should be set up for the entire test suite in a preload script.
 * See the monorepo root bunfig.toml.
 */

import { beforeAll } from 'bun:test';

import { runIntegrationSetup } from '@opengov/bedrock/testing';

beforeAll(runIntegrationSetup('postgres:18-alpine'), 120_000);
