import { BunContext } from '@effect/platform-bun';
import { afterAll, afterEach } from 'bun:test';
import { Layer, ManagedRuntime, TestContext } from 'effect';

import { SqlTest } from './sql-test';
import './integration-setup';

/**
 * Creates a runtime for integration tests that use a global Postgres test
 * container, and hooks it to bun:test lifecycle hooks so that individual test
 * suites don't have to.
 */
export const integrationTestRuntime = (testName?: string) => {
  const integrationTest = SqlTest.make(testName ?? crypto.randomUUID());

  const TestLayer = integrationTest.layer.pipe(
    Layer.provideMerge(TestContext.TestContext),
    Layer.provideMerge(BunContext.layer),
  );
  const testRuntime = ManagedRuntime.make(TestLayer);

  afterAll(() => testRuntime.dispose(), 10_000);
  afterEach(() => testRuntime.runPromise(integrationTest.afterEach()), 10_000);

  return testRuntime;
};
