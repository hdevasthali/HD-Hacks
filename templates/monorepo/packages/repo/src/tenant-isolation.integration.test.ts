import { SqlClient } from '@effect/sql';
import { describe, expect, it } from 'bun:test';
import { Effect } from 'effect';

import { EntityContext, EntityIdSchema, PlatformUserIdSchema } from '@opengov/bedrock';
import { withTenantIsolation, withTenantIsolationBypass } from '@opengov/bedrock/server';
import { BudgetModel, BudgetStatus, BudgetType } from '@opengov/template-monorepo-domain';

import { integrationTestRuntime } from '../testing/integration-test-bun.js';
import { BudgetRepo } from './budget.repo.js';

const actorId = PlatformUserIdSchema.make('00000000-0000-0000-0000-000000000001');
const entityA = EntityIdSchema.make('00000000-0000-0000-0000-00000000000a');
const entityB = EntityIdSchema.make('00000000-0000-0000-0000-00000000000b');

const runtime = integrationTestRuntime();

const makeBudget = (entityId: typeof entityA, name: string) =>
  BudgetModel.insert.make({
    entityId,
    fiscalYear: 2026,
    name,
    status: BudgetStatus.Draft,
    budgetType: BudgetType.Operating,
    createdBy: actorId,
    updatedBy: actorId,
  });

const seedWithBypass = (budgets: ReadonlyArray<{ entityId: typeof entityA; name: string }>) =>
  Effect.gen(function* () {
    const repo = yield* BudgetRepo;
    for (const b of budgets) {
      yield* repo.insert(makeBudget(b.entityId, b.name));
    }
  }).pipe(withTenantIsolationBypass, Effect.provide(BudgetRepo.Default));

describe('Tenant Isolation via RLS', () => {
  // 1. Basic isolation
  it('returns only rows for the isolated entity', () =>
    Effect.gen(function* () {
      yield* seedWithBypass([
        { entityId: entityA, name: 'A-budget' },
        { entityId: entityB, name: 'B-budget' },
      ]);

      const repo = yield* BudgetRepo;
      const budgets = yield* repo.findByFiscalYear(2026);
      expect(budgets.every((b: any) => b.entityId === entityA)).toBe(true);
      expect(budgets.some((b: any) => b.name === 'A-budget')).toBe(true);
      expect(budgets.some((b: any) => b.name === 'B-budget')).toBe(false);
    }).pipe(
      withTenantIsolation,
      Effect.provideService(EntityContext, { id: entityA }),
      Effect.provide(BudgetRepo.Default),
      runtime.runPromise,
    ));

  // 2. Default deny (no TI)
  it('returns no rows without withTenantIsolation', () =>
    Effect.gen(function* () {
      yield* seedWithBypass([{ entityId: entityA, name: 'invisible' }]);

      const repo = yield* BudgetRepo;
      const budgets = yield* repo.findByFiscalYear(2026);
      expect(budgets.length).toBe(0);
    }).pipe(Effect.provide(BudgetRepo.Default), runtime.runPromise));

  // 3. TI wrapping a transaction (recommended pattern)
  it('works with TI wrapping a transaction', () =>
    Effect.gen(function* () {
      yield* seedWithBypass([
        { entityId: entityA, name: 'A-tx' },
        { entityId: entityB, name: 'B-tx' },
      ]);

      const sql = yield* SqlClient.SqlClient;
      const repo = yield* BudgetRepo;
      const budgets = yield* sql.withTransaction(repo.findByFiscalYear(2026));
      expect(budgets.every((b: any) => b.entityId === entityA)).toBe(true);
      expect(budgets.some((b: any) => b.name === 'A-tx')).toBe(true);
    }).pipe(
      withTenantIsolation,
      Effect.provideService(EntityContext, { id: entityA }),
      Effect.provide(BudgetRepo.Default),
      runtime.runPromise,
    ));

  // 7. Write isolation: inserting a row for the wrong entity fails
  it('rejects writes for a different entity (WITH CHECK)', () =>
    Effect.gen(function* () {
      const repo = yield* BudgetRepo;
      const exit = yield* repo.insert(makeBudget(entityB, 'should-fail')).pipe(Effect.exit);
      expect(exit._tag).toBe('Failure');
    }).pipe(
      withTenantIsolation,
      Effect.provideService(EntityContext, { id: entityA }),
      Effect.provide(BudgetRepo.Default),
      runtime.runPromise,
    ));

  // 8. Bypass sees all entities
  it('bypass returns rows from all entities', () =>
    Effect.gen(function* () {
      yield* seedWithBypass([
        { entityId: entityA, name: 'A-bypass' },
        { entityId: entityB, name: 'B-bypass' },
      ]);

      const repo = yield* BudgetRepo;
      const budgets = yield* repo.findByFiscalYear(2026);
      const entities = new Set(budgets.map((b: any) => b.entityId));
      expect(entities.has(entityA)).toBe(true);
      expect(entities.has(entityB)).toBe(true);
    }).pipe(withTenantIsolationBypass, Effect.provide(BudgetRepo.Default), runtime.runPromise));
});
