import { PgDrizzle } from '@effect/sql-drizzle/Pg';
import { and, eq } from 'drizzle-orm';
import { Effect, Schema } from 'effect';

import { makeRepository } from '@opengov/bedrock/server';
import { type BudgetId, type DepartmentId, LineItemModel } from '@opengov/template-monorepo-domain';

import { budgetLineItems } from './schema.js';

const REPO_NAME = 'LineItemRepo';

export class LineItemRepo extends Effect.Service<LineItemRepo>()(REPO_NAME, {
  effect: Effect.gen(function* () {
    const repo = yield* makeRepository(LineItemModel, budgetLineItems, {
      spanPrefix: REPO_NAME,
      idColumn: 'id',
    });

    const drizzle = yield* PgDrizzle;

    const findByBudgetId = (budgetId: BudgetId) =>
      drizzle
        .select()
        .from(budgetLineItems)
        .where(eq(budgetLineItems.budgetId, budgetId))
        .pipe(
          Effect.flatMap(Schema.decode(Schema.Array(LineItemModel))),
          Effect.orDie,
          Effect.withSpan(`${REPO_NAME}.findByBudgetId`, {
            captureStackTrace: false,
          }),
        );

    const findByBudgetAndDepartment = (budgetId: BudgetId, departmentId: DepartmentId) =>
      drizzle
        .select()
        .from(budgetLineItems)
        .where(
          and(
            eq(budgetLineItems.budgetId, budgetId),
            eq(budgetLineItems.departmentId, departmentId),
          ),
        )
        .pipe(
          Effect.flatMap(Schema.decode(Schema.Array(LineItemModel))),
          Effect.orDie,
          Effect.withSpan(`${REPO_NAME}.findByBudgetAndDepartment`, {
            captureStackTrace: false,
          }),
        );

    return {
      ...repo,
      findByBudgetId,
      findByBudgetAndDepartment,
    };
  }),
}) {}
