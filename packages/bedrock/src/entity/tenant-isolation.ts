import { SqlClient, SqlConnection } from '@effect/sql';
import { sql } from 'drizzle-orm';
import { pgPolicy } from 'drizzle-orm/pg-core';
import { Context, Effect, FiberRef, Option, Scope } from 'effect';

import { EntityContext } from './entity';

const pgTenantIsolationUsing = sql`
  current_setting('app.bypass_rls', true) = 'true'
  OR "entity_id" = NULLIF(current_setting('app.entity_id', true), '')::uuid
`;

/**
 * The RLS policy that is used to enforce tenant isolation.
 *
 * @example
 * ```typescript
 * const todo = pgTable('todos', {
 *   id: uuid().primaryKey().notNull().defaultRandom(),
 *   entityId: uuid('entity_id').notNull(),
 *   description: text('description').notNull(),
 * }, () => [pgTenantIsolationPolicy]);
 * todo.enableRLS();
 * ```
 */
export const pgTenantIsolationPolicy = pgPolicy('tenant_isolation', {
  as: 'permissive',
  for: 'all',
  using: pgTenantIsolationUsing,
  withCheck: pgTenantIsolationUsing,
});

// ---------------------------------------------------------------------------
// Internal state tracking for idempotency
// ---------------------------------------------------------------------------

interface TenantIsolationStateId {
  readonly _: unique symbol;
}

type TenantIsolationStateValue =
  | { readonly _tag: 'entity'; readonly entityId: string }
  | { readonly _tag: 'bypass' };

const TenantIsolationState = Context.GenericTag<TenantIsolationStateId, TenantIsolationStateValue>(
  '@opengov/bedrock/TenantIsolationState',
);

const setConfig = (conn: SqlConnection.Connection, key: string, value: string, isLocal: boolean) =>
  conn.executeRaw(`SELECT set_config('${key}', $1, $2)`, [value, isLocal]).pipe(Effect.orDie);

const currentSettingValue = (conn: SqlConnection.Connection, key: string) =>
  conn.executeRaw(`SELECT current_setting('${key}', true) AS v`, []).pipe(
    Effect.map((raw) => {
      const rows = raw as ReadonlyArray<Record<string, unknown>>;
      const v = rows[0]?.v;
      return typeof v === 'string' ? v : '';
    }),
    Effect.orDie,
  );

const pinConnectionAndRun = <A, E, R>(
  effect: Effect.Effect<A, E, R>,
  restore: <A2, E2, R2>(eff: Effect.Effect<A2, E2, R2>) => Effect.Effect<A2, E2, R2>,
  sql: SqlClient.SqlClient,
  state: TenantIsolationStateValue,
  setupGuc: (conn: SqlConnection.Connection) => Effect.Effect<void>,
  cleanupGuc: (conn: SqlConnection.Connection) => Effect.Effect<void>,
): Effect.Effect<A, E, R> =>
  Effect.flatMap(Effect.context<never>(), (context) =>
    Effect.gen(function* () {
      const scope = yield* Scope.make();
      const conn = yield* Scope.extend(sql.reserve, scope).pipe(Effect.orDie);
      yield* setupGuc(conn);

      // depth = -1: "connection pinned for tenant isolation, no transaction
      // started." withTransaction reads depth from TransactionConnection and
      // computes (depth + 1) as the transaction nesting id. With depth = -1,
      // the first withTransaction sees id = 0 and issues BEGIN on this pinned
      // connection. Subsequent nested withTransaction calls see id > 0 and
      // use SAVEPOINTs. getConnection (internal to @effect/sql) only reads
      // the connection (index 0) and ignores depth entirely.
      const newContext = Context.add(
        Context.add(context, SqlClient.TransactionConnection, [conn, -1] as const),
        TenantIsolationState,
        state,
      );
      const exit = yield* Effect.locally(restore(effect), FiberRef.currentContext, newContext).pipe(
        Effect.exit,
      );

      const cleanup = cleanupGuc(conn).pipe(Effect.ensuring(Scope.close(scope, exit)));
      return yield* Effect.zipRight(cleanup, exit);
    }),
  );

const reuseTransactionConnAndRun = <A, E, R>(
  effect: Effect.Effect<A, E, R>,
  restore: <A2, E2, R2>(eff: Effect.Effect<A2, E2, R2>) => Effect.Effect<A2, E2, R2>,
  conn: SqlConnection.Connection,
  warningSource: string,
  setupGuc: (conn: SqlConnection.Connection) => Effect.Effect<void>,
  restoreGuc: (conn: SqlConnection.Connection, prev: Record<string, string>) => Effect.Effect<void>,
  gucKeys: ReadonlyArray<string>,
): Effect.Effect<A, E, R> =>
  Effect.gen(function* () {
    yield* Effect.logWarning(
      `${warningSource}: used inside a transaction. ` +
        `Prefer wrapping the transaction with ${warningSource} instead. ` +
        'Concurrent use of withTenantIsolation/withTenantIsolationBypass ' +
        'within a transaction is unsafe.',
    );
    const prev: Record<string, string> = {};
    for (const key of gucKeys) {
      prev[key] = yield* currentSettingValue(conn, key);
    }
    yield* setupGuc(conn);
    return yield* Effect.ensuring(restore(effect), restoreGuc(conn, prev));
  });

/**
 * Pins a database connection for the duration of `effect` and sets the
 * PostgreSQL GUC `app.entity_id` so that RLS policies restrict all queries to
 * the current entity (tenant).
 *
 * The policy is configured using {@link pgTenantIsolationPolicy}.
 *
 * ### Idempotency
 *
 * Calls are idempotent: if the connection is already pinned for the same
 * entity (outside a transaction), the call is a free no-op. This makes it safe
 * to call at every level — handler, service, nested service — without acquiring
 * extra connections.
 *
 * ### Recommended pattern
 *
 * Set isolation **around** transactions:
 *
 * ```ts
 * queries.pipe(sql.withTransaction, withTenantIsolation)
 * ```
 *
 * ### Nesting
 *
 * - Outside a transaction, each call with a **different** entity acquires its
 *   own connection. The outer connection is restored when the inner scope
 *   exits.
 * - Inside a transaction (depth ≥ 0) the existing connection is reused and
 *   `entity_id` is set transaction-locally. A warning is logged because
 *   concurrent fibers sharing that connection can race on the GUC state.
 *
 * ### Concurrency
 *
 * Inside a transaction, concurrent operations that change the tenant context
 * (nested `withTenantIsolation` or `withTenantIsolationBypass`) produce
 * undefined behavior due to GUC race conditions on the shared connection.
 * Use sequential composition within transactions. Outside transactions,
 * concurrency is fully safe because each nested call acquires its own
 * connection.
 *
 * ### Two-connection subtlety
 *
 * Outside a transaction, nested calls acquire separate connections.  Data
 * committed on the outer connection is visible to the inner one (READ
 * COMMITTED), but there is no cross-connection transactional atomicity.
 * Wrap in a transaction if you need atomicity across scopes.
 *
 * @example
 * ```ts
 * // drizzle schema
 * const todo = pgTable('todos', {
 *   id: uuid().primaryKey().notNull().defaultRandom(),
 *   entityId: uuid('entity_id').notNull(),
 *   description: text('description').notNull(),
 * }, () => [pgTenantIsolationPolicy]);
 * todo.enableRLS();
 *
 * // usage
 * PgDrizzle.pipe(
 *   Effect.andThen(drizzle => drizzle.select().from(todo)),
 *   withTenantIsolation,
 * )
 * ```
 */
export const withTenantIsolation = <A, E, R>(
  effect: Effect.Effect<A, E, R>,
): Effect.Effect<A, E, R | SqlClient.SqlClient | EntityContext> =>
  Effect.uninterruptibleMask((restore) =>
    Effect.gen(function* () {
      const entityId = (yield* EntityContext).id;
      const sql = yield* SqlClient.SqlClient;
      const existing = yield* Effect.serviceOption(SqlClient.TransactionConnection);
      const currentState = yield* Effect.serviceOption(TenantIsolationState);

      // Idempotent: already isolated to this entity on a pinned connection.
      if (
        Option.isSome(currentState) &&
        currentState.value._tag === 'entity' &&
        currentState.value.entityId === entityId &&
        (Option.isNone(existing) || existing.value[1] < 0)
      ) {
        return yield* restore(effect);
      }

      // Inside a real transaction (depth >= 0): reuse the connection, set
      // entity_id transaction-locally, and restore the previous value on exit.
      if (Option.isSome(existing) && existing.value[1] >= 0) {
        return yield* reuseTransactionConnAndRun(
          effect,
          restore,
          existing.value[0],
          'withTenantIsolation',
          (conn) => setConfig(conn, 'app.entity_id', entityId, true),
          (conn, prev) => setConfig(conn, 'app.entity_id', prev['app.entity_id'] ?? '', true),
          ['app.entity_id'],
        );
      }

      // Outside a transaction (or inside another TI, depth < 0): acquire a new
      // connection to avoid mutating the outer scope's GUC.
      return yield* pinConnectionAndRun(
        effect,
        restore,
        sql,
        { _tag: 'entity', entityId } as const,
        (conn) => setConfig(conn, 'app.entity_id', entityId, false),
        (conn) => setConfig(conn, 'app.entity_id', '', false),
      );
    }),
  );

/**
 * Pins a database connection for the duration of `effect` and sets the
 * PostgreSQL GUC `app.bypass_rls` to `'true'`, making **all** rows visible
 * regardless of entity. Useful for admin operations, cross-tenant lookups, and
 * test seeding.
 *
 * Does **not** require `EntityContext`.
 *
 * See {@link withTenantIsolation} for full documentation on nesting,
 * concurrency, and the two-connection subtlety — the same rules apply.
 */
export const withTenantIsolationBypass = <A, E, R>(
  effect: Effect.Effect<A, E, R>,
): Effect.Effect<A, E, R | SqlClient.SqlClient> =>
  Effect.uninterruptibleMask((restore) =>
    Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      const existing = yield* Effect.serviceOption(SqlClient.TransactionConnection);
      const currentState = yield* Effect.serviceOption(TenantIsolationState);

      // Idempotent: already in bypass mode on a pinned connection.
      if (
        Option.isSome(currentState) &&
        currentState.value._tag === 'bypass' &&
        (Option.isNone(existing) || existing.value[1] < 0)
      ) {
        return yield* restore(effect);
      }

      // Inside a real transaction (depth >= 0): reuse the connection.
      if (Option.isSome(existing) && existing.value[1] >= 0) {
        return yield* reuseTransactionConnAndRun(
          effect,
          restore,
          existing.value[0],
          'withTenantIsolationBypass',
          (conn) => setConfig(conn, 'app.bypass_rls', 'true', true),
          (conn, prev) =>
            Effect.all([
              setConfig(conn, 'app.bypass_rls', prev['app.bypass_rls'] ?? '', true),
              setConfig(conn, 'app.entity_id', prev['app.entity_id'] ?? '', true),
            ]).pipe(Effect.asVoid),
          ['app.bypass_rls', 'app.entity_id'],
        );
      }

      // Outside a transaction: acquire a new connection.
      return yield* pinConnectionAndRun(
        effect,
        restore,
        sql,
        { _tag: 'bypass' } as const,
        (conn) => setConfig(conn, 'app.bypass_rls', 'true', false),
        (conn) => setConfig(conn, 'app.bypass_rls', '', false),
      );
    }),
  );
