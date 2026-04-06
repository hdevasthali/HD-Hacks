import { SqlClient } from '@effect/sql';
import { describe, expect, it } from 'bun:test';
import { Effect } from 'effect';

import { PgContainerRemote } from './pg-container';
import '../../testing/integration-setup';

describe('PgContainer', () => {
  describe('uses global container across multiple test files', () => {
    it('should query just fine from sql client', () =>
      Effect.gen(function* () {
        const sql = yield* SqlClient.SqlClient;
        const result = yield* sql`SELECT 1 as one`;
        expect(result).toBeDefined();
        expect(result[0]?.one).toBe(1);
      }).pipe(Effect.provide(PgContainerRemote.AdminClientGlobal), Effect.runPromise));
  });
});
