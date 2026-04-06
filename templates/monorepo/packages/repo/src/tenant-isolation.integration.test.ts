import { SqlClient } from '@effect/sql';
import { describe, expect, it } from 'bun:test';
import { Effect } from 'effect';

import { EntityContext, EntityIdSchema, PlatformUserIdSchema } from '@opengov/bedrock';
import { withTenantIsolation, withTenantIsolationBypass } from '@opengov/bedrock/server';
import { TodoModel, TodoStatus } from '@opengov/template-monorepo-domain';

import { integrationTestRuntime } from '../testing/integration-test-bun.js';
import { TodoRepo } from './todo.repo.js';

const actorId = PlatformUserIdSchema.make('00000000-0000-0000-0000-000000000001');
const entityA = EntityIdSchema.make('00000000-0000-0000-0000-00000000000a');
const entityB = EntityIdSchema.make('00000000-0000-0000-0000-00000000000b');

const runtime = integrationTestRuntime();

const makeTodo = (entityId: typeof entityA, description: string) =>
  TodoModel.insert.make({
    entityId,
    description,
    status: TodoStatus.Pending,
    createdBy: actorId,
    updatedBy: actorId,
  });

const seedWithBypass = (todos: ReadonlyArray<{ entityId: typeof entityA; description: string }>) =>
  Effect.gen(function* () {
    const repo = yield* TodoRepo;
    for (const t of todos) {
      yield* repo.insert(makeTodo(t.entityId, t.description));
    }
  }).pipe(withTenantIsolationBypass, Effect.provide(TodoRepo.Default));

describe('Tenant Isolation via RLS', () => {
  // 1. Basic isolation
  it('returns only rows for the isolated entity', () =>
    Effect.gen(function* () {
      yield* seedWithBypass([
        { entityId: entityA, description: 'A-todo' },
        { entityId: entityB, description: 'B-todo' },
      ]);

      const repo = yield* TodoRepo;
      const todos = yield* repo.findMany();
      expect(todos.every((t) => t.entityId === entityA)).toBe(true);
      expect(todos.some((t) => t.description === 'A-todo')).toBe(true);
      expect(todos.some((t) => t.description === 'B-todo')).toBe(false);
    }).pipe(
      withTenantIsolation,
      Effect.provideService(EntityContext, { id: entityA }),
      Effect.provide(TodoRepo.Default),
      runtime.runPromise,
    ));

  // 2. Default deny (no TI)
  it('returns no rows without withTenantIsolation', () =>
    Effect.gen(function* () {
      yield* seedWithBypass([{ entityId: entityA, description: 'invisible' }]);

      const repo = yield* TodoRepo;
      const todos = yield* repo.findMany();
      expect(todos.length).toBe(0);
    }).pipe(Effect.provide(TodoRepo.Default), runtime.runPromise));

  // 3. TI wrapping a transaction (recommended pattern)
  it('works with TI wrapping a transaction', () =>
    Effect.gen(function* () {
      yield* seedWithBypass([
        { entityId: entityA, description: 'A-tx' },
        { entityId: entityB, description: 'B-tx' },
      ]);

      const sql = yield* SqlClient.SqlClient;
      const repo = yield* TodoRepo;
      const todos = yield* sql.withTransaction(repo.findMany());
      expect(todos.every((t) => t.entityId === entityA)).toBe(true);
      expect(todos.some((t) => t.description === 'A-tx')).toBe(true);
    }).pipe(
      withTenantIsolation,
      Effect.provideService(EntityContext, { id: entityA }),
      Effect.provide(TodoRepo.Default),
      runtime.runPromise,
    ));

  // 4. Transaction wrapping TI (warns, still correct)
  it('works with transaction wrapping TI', () =>
    Effect.gen(function* () {
      yield* seedWithBypass([
        { entityId: entityA, description: 'A-inner-tx' },
        { entityId: entityB, description: 'B-inner-tx' },
      ]);

      const sql = yield* SqlClient.SqlClient;
      const repo = yield* TodoRepo;
      const todos = yield* sql.withTransaction(
        Effect.gen(function* () {
          return yield* repo.findMany();
        }).pipe(withTenantIsolation, Effect.provideService(EntityContext, { id: entityA })),
      );
      expect(todos.every((t) => t.entityId === entityA)).toBe(true);
    }).pipe(Effect.provide(TodoRepo.Default), runtime.runPromise));

  // 5. Nested TI with different entities (no Tx)
  it('nested TI scopes isolate independently', () =>
    Effect.gen(function* () {
      yield* seedWithBypass([
        { entityId: entityA, description: 'A-nested' },
        { entityId: entityB, description: 'B-nested' },
      ]);

      const repo = yield* TodoRepo;

      // Outer: entity A
      const outerBefore = yield* repo.findMany();
      expect(outerBefore.every((t) => t.entityId === entityA)).toBe(true);

      // Inner: entity B
      const innerTodos = yield* Effect.gen(function* () {
        const r = yield* TodoRepo;
        return yield* r.findMany();
      }).pipe(
        withTenantIsolation,
        Effect.provideService(EntityContext, { id: entityB }),
        Effect.provide(TodoRepo.Default),
      );
      expect(innerTodos.every((t) => t.entityId === entityB)).toBe(true);

      // Outer still entity A
      const outerAfter = yield* repo.findMany();
      expect(outerAfter.every((t) => t.entityId === entityA)).toBe(true);
    }).pipe(
      withTenantIsolation,
      Effect.provideService(EntityContext, { id: entityA }),
      Effect.provide(TodoRepo.Default),
      runtime.runPromise,
    ));

  // 6. Nested TI inside a transaction
  it('nested TI inside transaction overrides and restores entity', () =>
    Effect.gen(function* () {
      yield* seedWithBypass([
        { entityId: entityA, description: 'A-tx-nested' },
        { entityId: entityB, description: 'B-tx-nested' },
      ]);

      const sql = yield* SqlClient.SqlClient;
      const repo = yield* TodoRepo;

      yield* sql.withTransaction(
        Effect.gen(function* () {
          // Before inner TI: entity A
          const before = yield* repo.findMany();
          expect(before.every((t) => t.entityId === entityA)).toBe(true);

          // Inner TI(B)
          const innerTodos = yield* Effect.gen(function* () {
            const r = yield* TodoRepo;
            return yield* r.findMany();
          }).pipe(
            withTenantIsolation,
            Effect.provideService(EntityContext, { id: entityB }),
            Effect.provide(TodoRepo.Default),
          );
          expect(innerTodos.every((t) => t.entityId === entityB)).toBe(true);

          // After inner TI: entity A restored
          const after = yield* repo.findMany();
          expect(after.every((t) => t.entityId === entityA)).toBe(true);
        }),
      );
    }).pipe(
      withTenantIsolation,
      Effect.provideService(EntityContext, { id: entityA }),
      Effect.provide(TodoRepo.Default),
      runtime.runPromise,
    ));

  // 7. Write isolation: inserting a row for the wrong entity fails
  it('rejects writes for a different entity (WITH CHECK)', () =>
    Effect.gen(function* () {
      const repo = yield* TodoRepo;
      const exit = yield* repo.insert(makeTodo(entityB, 'should-fail')).pipe(Effect.exit);
      expect(exit._tag).toBe('Failure');
    }).pipe(
      withTenantIsolation,
      Effect.provideService(EntityContext, { id: entityA }),
      Effect.provide(TodoRepo.Default),
      runtime.runPromise,
    ));

  // 8. Bypass sees all entities
  it('bypass returns rows from all entities', () =>
    Effect.gen(function* () {
      yield* seedWithBypass([
        { entityId: entityA, description: 'A-bypass' },
        { entityId: entityB, description: 'B-bypass' },
      ]);

      const repo = yield* TodoRepo;
      const todos = yield* repo.findMany();
      const entities = new Set(todos.map((t) => t.entityId));
      expect(entities.has(entityA)).toBe(true);
      expect(entities.has(entityB)).toBe(true);
    }).pipe(withTenantIsolationBypass, Effect.provide(TodoRepo.Default), runtime.runPromise));

  // 9. Bypass inside TI: bypass scope sees all, outer TI restored
  it('bypass inside TI: inner sees all, outer sees only its entity', () =>
    Effect.gen(function* () {
      yield* seedWithBypass([
        { entityId: entityA, description: 'A-bp-inner' },
        { entityId: entityB, description: 'B-bp-inner' },
      ]);

      const repo = yield* TodoRepo;

      // Outer TI(A): only entity A
      const outerBefore = yield* repo.findMany();
      expect(outerBefore.every((t) => t.entityId === entityA)).toBe(true);

      // Inner bypass: all entities
      const innerTodos = yield* Effect.gen(function* () {
        const r = yield* TodoRepo;
        return yield* r.findMany();
      }).pipe(withTenantIsolationBypass, Effect.provide(TodoRepo.Default));
      const innerEntities = new Set(innerTodos.map((t) => t.entityId));
      expect(innerEntities.has(entityA)).toBe(true);
      expect(innerEntities.has(entityB)).toBe(true);

      // Outer TI(A) restored
      const outerAfter = yield* repo.findMany();
      expect(outerAfter.every((t) => t.entityId === entityA)).toBe(true);
    }).pipe(
      withTenantIsolation,
      Effect.provideService(EntityContext, { id: entityA }),
      Effect.provide(TodoRepo.Default),
      runtime.runPromise,
    ));

  // 10. TI inside bypass: inner narrows to specific entity
  it('TI inside bypass: inner sees only its entity, outer sees all', () =>
    Effect.gen(function* () {
      yield* seedWithBypass([
        { entityId: entityA, description: 'A-ti-inner' },
        { entityId: entityB, description: 'B-ti-inner' },
      ]);

      const repo = yield* TodoRepo;

      // Outer bypass: all entities
      const outerBefore = yield* repo.findMany();
      const outerEntitiesBefore = new Set(outerBefore.map((t) => t.entityId));
      expect(outerEntitiesBefore.has(entityA)).toBe(true);
      expect(outerEntitiesBefore.has(entityB)).toBe(true);

      // Inner TI(A): only entity A
      const innerTodos = yield* Effect.gen(function* () {
        const r = yield* TodoRepo;
        return yield* r.findMany();
      }).pipe(
        withTenantIsolation,
        Effect.provideService(EntityContext, { id: entityA }),
        Effect.provide(TodoRepo.Default),
      );
      expect(innerTodos.every((t) => t.entityId === entityA)).toBe(true);

      // Outer bypass restored
      const outerAfter = yield* repo.findMany();
      const outerEntitiesAfter = new Set(outerAfter.map((t) => t.entityId));
      expect(outerEntitiesAfter.has(entityA)).toBe(true);
      expect(outerEntitiesAfter.has(entityB)).toBe(true);
    }).pipe(withTenantIsolationBypass, Effect.provide(TodoRepo.Default), runtime.runPromise));

  // 11. Idempotency: nested same-entity calls are no-ops
  it('nested same-entity TI is idempotent', () =>
    Effect.gen(function* () {
      yield* seedWithBypass([{ entityId: entityA, description: 'A-idem' }]);

      const repo = yield* TodoRepo;

      // Outer: entity A
      const outer = yield* repo.findMany();
      expect(outer.some((t) => t.description === 'A-idem')).toBe(true);

      // Inner (same entity A) should be a no-op but produce the same result
      const inner = yield* Effect.gen(function* () {
        const r = yield* TodoRepo;
        return yield* r.findMany();
      }).pipe(
        withTenantIsolation,
        Effect.provideService(EntityContext, { id: entityA }),
        Effect.provide(TodoRepo.Default),
      );
      expect(inner.some((t) => t.description === 'A-idem')).toBe(true);
    }).pipe(
      withTenantIsolation,
      Effect.provideService(EntityContext, { id: entityA }),
      Effect.provide(TodoRepo.Default),
      runtime.runPromise,
    ));
});
