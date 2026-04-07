import { describe, expect, it } from 'bun:test';
import { Effect, Option } from 'effect';

import { EntityIdSchema, PlatformUserIdSchema } from '@opengov/bedrock';
import { withTenantIsolationBypass } from '@opengov/bedrock/server';
import { BudgetModel, BudgetStatus, BudgetType } from '@opengov/template-monorepo-domain';

import { integrationTestRuntime } from '../testing/integration-test-bun.js';
import { BudgetRepo } from './budget.repo.js';

const actorId = PlatformUserIdSchema.make('00000000-0000-0000-0000-000000000001');
const entityId = EntityIdSchema.make('00000000-0000-0000-0000-000000000002');

const runtime = integrationTestRuntime();

describe('BudgetRepo', () => {
  describe('with SqlTest layer', () => {
    it('should insert and findById a budget', () =>
      Effect.gen(function* () {
        const repo = yield* BudgetRepo;

        const inserted = yield* repo.insert(
          BudgetModel.insert.make({
            entityId,
            fiscalYear: 2026,
            name: 'FY2026 Operating Budget',
            status: BudgetStatus.Draft,
            budgetType: BudgetType.Operating,
            createdBy: actorId,
            updatedBy: actorId,
          }),
        );

        expect(inserted.id).toBeDefined();
        expect(inserted.name).toBe('FY2026 Operating Budget');
        expect(inserted.status).toBe(BudgetStatus.Draft);

        const foundById = yield* repo.findById(inserted.id);
        expect(Option.isSome(foundById)).toBe(true);
        expect(Option.getOrThrow(foundById).name).toBe('FY2026 Operating Budget');
      }).pipe(withTenantIsolationBypass, Effect.provide(BudgetRepo.Default), runtime.runPromise));

    it('should findByFiscalYear', () =>
      Effect.gen(function* () {
        const repo = yield* BudgetRepo;

        yield* repo.insert(
          BudgetModel.insert.make({
            entityId,
            fiscalYear: 2027,
            name: 'FY2027 Capital Budget',
            status: BudgetStatus.Draft,
            budgetType: BudgetType.Capital,
            createdBy: actorId,
            updatedBy: actorId,
          }),
        );

        const results = yield* repo.findByFiscalYear(2027);
        expect(results.length).toBeGreaterThanOrEqual(1);
        expect(results[0]!.fiscalYear).toBe(2027);
      }).pipe(withTenantIsolationBypass, Effect.provide(BudgetRepo.Default), runtime.runPromise));
  });
});
