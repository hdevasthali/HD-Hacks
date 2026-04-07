import { PgDrizzle } from '@effect/sql-drizzle/Pg';
import { eq } from 'drizzle-orm';
import { Effect, Schema } from 'effect';

import { makeRepository } from '@opengov/bedrock/server';
import { BudgetModel, type BudgetStatus } from '@opengov/template-monorepo-domain';

import { budgets } from './schema.js';

const REPO_NAME = 'BudgetRepo';

export class BudgetRepo extends Effect.Service<BudgetRepo>()(REPO_NAME, {
  effect: Effect.gen(function* () {
    const repo = yield* makeRepository(BudgetModel, budgets, {
      spanPrefix: REPO_NAME,
      idColumn: 'id',
    });

    const drizzle = yield* PgDrizzle;

    const findMany = () =>
      drizzle
        .select()
        .from(budgets)
        .pipe(
          Effect.flatMap(Schema.decode(Schema.Array(BudgetModel))),
          Effect.orDie,
          Effect.withSpan(`${REPO_NAME}.findMany`, {
            captureStackTrace: false,
          }),
        );

    const findByFiscalYear = (fiscalYear: number) =>
      drizzle
        .select()
        .from(budgets)
        .where(eq(budgets.fiscalYear, fiscalYear))
        .pipe(
          Effect.flatMap(Schema.decode(Schema.Array(BudgetModel))),
          Effect.orDie,
          Effect.withSpan(`${REPO_NAME}.findByFiscalYear`, {
            captureStackTrace: false,
          }),
        );

    const findByStatus = (status: BudgetStatus) =>
      drizzle
        .select()
        .from(budgets)
        .where(eq(budgets.status, status))
        .pipe(
          Effect.flatMap(Schema.decode(Schema.Array(BudgetModel))),
          Effect.orDie,
          Effect.withSpan(`${REPO_NAME}.findByStatus`, {
            captureStackTrace: false,
          }),
        );

    return {
      ...repo,
      findMany,
      findByFiscalYear,
      findByStatus,
    };
  }),
}) {}
