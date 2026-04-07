import { PgDrizzle } from '@effect/sql-drizzle/Pg';
import { eq } from 'drizzle-orm';
import { Effect, Schema } from 'effect';

import { makeRepository } from '@opengov/bedrock/server';
import { type BudgetId, PositionModel } from '@opengov/template-monorepo-domain';

import { budgetPositions } from './schema.js';

const REPO_NAME = 'PositionRepo';

export class PositionRepo extends Effect.Service<PositionRepo>()(REPO_NAME, {
  effect: Effect.gen(function* () {
    const repo = yield* makeRepository(PositionModel, budgetPositions, {
      spanPrefix: REPO_NAME,
      idColumn: 'id',
    });

    const drizzle = yield* PgDrizzle;

    const findByBudgetId = (budgetId: BudgetId) =>
      drizzle
        .select()
        .from(budgetPositions)
        .where(eq(budgetPositions.budgetId, budgetId))
        .pipe(
          Effect.flatMap(Schema.decode(Schema.Array(PositionModel))),
          Effect.orDie,
          Effect.withSpan(`${REPO_NAME}.findByBudgetId`, {
            captureStackTrace: false,
          }),
        );

    return {
      ...repo,
      findByBudgetId,
    };
  }),
}) {}
