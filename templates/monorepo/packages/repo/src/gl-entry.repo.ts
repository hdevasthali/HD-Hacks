import { PgDrizzle } from '@effect/sql-drizzle/Pg';
import { eq } from 'drizzle-orm';
import { Effect, Schema } from 'effect';

import { makeRepository } from '@opengov/bedrock/server';
import { type BudgetId, GlJournalEntryLineModel } from '@opengov/template-monorepo-domain';

import { glJournalEntryLines } from './schema.js';

const REPO_NAME = 'GlEntryRepo';

export class GlEntryRepo extends Effect.Service<GlEntryRepo>()(REPO_NAME, {
  effect: Effect.gen(function* () {
    const repo = yield* makeRepository(GlJournalEntryLineModel, glJournalEntryLines, {
      spanPrefix: REPO_NAME,
      idColumn: 'id',
    });

    const drizzle = yield* PgDrizzle;

    const findByBudgetId = (budgetId: BudgetId) =>
      drizzle
        .select()
        .from(glJournalEntryLines)
        .where(eq(glJournalEntryLines.budgetId, budgetId))
        .pipe(
          Effect.flatMap(Schema.decode(Schema.Array(GlJournalEntryLineModel))),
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
