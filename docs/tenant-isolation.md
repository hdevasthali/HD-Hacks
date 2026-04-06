# Tenant Isolation

Bedrock enforces tenant isolation at the database level using
[PostgreSQL Row-Level Security (RLS)](https://www.postgresql.org/docs/current/ddl-rowsecurity.html).

Every query that flows through the application connection automatically sees
only the rows belonging to the current tenant, without requiring an explicit
`WHERE` clause in each query. This protection extends to all `SELECT`, `SELECT`,
`INSERT`, `UPDATE`, and `DELETE` queries, regardless of how they are
constructed.

The current tenant is set via a combination of 3 factors:

- `EntityContext` a context holding the current runtime entity. E.g. an API
  should set it per request via middleware.
- `withTenantIsolation`, which obtains the current entity from `EntityContext`
  and applies it to an `app.entity_id` setting in the Postgres session.
- A `pgTenantIsolationPolicy` PG policy checking the `app.entity_id` against the
  `entity_id` column in a RLS-enabled table.

Similarly, `withTenantIsolationBypass` sets `app.bypass_rls` which makes the
policy ignore the entity id check. This is generally reserved for multi-entity
scenarios (e.g. before an entity has been determined for the request) and no
entity scenarios (for for objects not scoped to an entity, such like a OpenGov
user).

The default behavior is for RLS to be enabled and the check to fail. You must
set `app.entity_id` (via `withTenantIsolation`) or, less often,
`withTenantIsolationBypass` to obtain any results from your queries.

Table owner database users are exempt from RLS.

## Setup

For `withTenantIsolation` to work, you must enable add the
`pgTenantIsolationPolicy` Postgres policy and enable RLS for tables where you
want it applied. The table must have an `entityId` column.

```ts
const todo = pgTable(
  'todos',
  {
    id: uuid().primaryKey().notNull().defaultRandom(),
    entityId: uuid('entity_id').notNull(), // <-
    description: text('description').notNull(),
  },
  () => [pgTenantIsolationPolicy], // <-
);
todo.enableRLS(); // <-
```

## Usage

### `withTenantIsolation`

```typescript
import { withTenantIsolation } from '@opengov/bedrock/server';

const todos = yield * repo.findMany().pipe(withTenantIsolation);
```

Pins a database connection for the duration of the wrapped effect and sets
`app.entity_id` from the current `EntityContext`. All queries within the scope
see only the rows belonging to that entity.

### `withTenantIsolationBypass`

```typescript
import { withTenantIsolationBypass } from '@opengov/bedrock/server';

const allTodos = yield * repo.findMany().pipe(withTenantIsolationBypass);
```

Sets `app.bypass_rls` to `'true'`, making all rows visible regardless of
entity. Useful for admin operations, cross-tenant reporting, and test seeding.

## Best practices

### Isolation around transactions

```typescript
queries.pipe(sql.withTransaction, withTenantIsolation);
```

Setting isolation **outside** the transaction is preferred. The pinned
connection carries the GUC into the transaction, so every statement inside
sees the correct tenant context without additional setup.

## Nesting and composition

The wrappers compose freely. The rules depend on whether you are inside or
outside a transaction.

### Outside a transaction

Each call acquires its own connection, so nesting is fully safe:

```typescript
// Outer: entity A
withTenantIsolation(
  Effect.gen(function* () {
    // queries see entity A
    const inner = yield* pipe(
      repo.findMany(),
      // Inner: entity B — acquires a separate connection
      withTenantIsolation,
      Effect.provideService(EntityContext, { id: entityB }),
    );
    // back to entity A
  }),
);
```

- **Different entities**: the inner scope gets its own connection; the outer
  connection is untouched.
- **Same entity**: idempotent; the inner call is a no-op (no extra connection
  acquired).
- **Bypass inside tenant isolation**: inner scope sees all rows; outer scope is
  restored to its entity on exit.
- **Tenant isolation inside bypass**: inner scope narrows to a specific entity;
  outer scope is restored to bypass on exit.

### Inside a transaction

When a transaction is already active, nesting reuses the existing connection
and sets the GUC transaction-locally (`SET LOCAL`). A warning is logged because
**concurrent fibers** sharing that connection can race on the GUC state:

> withTenantIsolation: used inside a transaction. Prefer wrapping the
> transaction with withTenantIsolation instead. Concurrent use of
> withTenantIsolation/withTenantIsolationBypass within a transaction is unsafe.

Use sequential composition within transactions. Outside transactions,
concurrency is fully safe.
