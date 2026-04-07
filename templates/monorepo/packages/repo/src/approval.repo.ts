import { PgDrizzle } from '@effect/sql-drizzle/Pg';
import { and, eq } from 'drizzle-orm';
import { Effect, Schema } from 'effect';

import { makeRepository } from '@opengov/bedrock/server';
import {
  ApprovalModel,
  ApprovalStatus,
  type BudgetId,
} from '@opengov/template-monorepo-domain';
import type { PlatformUserId } from '@opengov/bedrock';

import { budgetApprovals } from './schema.js';

const REPO_NAME = 'ApprovalRepo';

export class ApprovalRepo extends Effect.Service<ApprovalRepo>()(REPO_NAME, {
  effect: Effect.gen(function* () {
    const repo = yield* makeRepository(ApprovalModel, budgetApprovals, {
      spanPrefix: REPO_NAME,
      idColumn: 'id',
    });

    const drizzle = yield* PgDrizzle;

    const findByBudgetId = (budgetId: BudgetId) =>
      drizzle
        .select()
        .from(budgetApprovals)
        .where(eq(budgetApprovals.budgetId, budgetId))
        .pipe(
          Effect.flatMap(Schema.decode(Schema.Array(ApprovalModel))),
          Effect.orDie,
          Effect.withSpan(`${REPO_NAME}.findByBudgetId`, {
            captureStackTrace: false,
          }),
        );

    const findPendingForApprover = (approverId: PlatformUserId) =>
      drizzle
        .select()
        .from(budgetApprovals)
        .where(
          and(
            eq(budgetApprovals.approverId, approverId),
            eq(budgetApprovals.status, ApprovalStatus.Pending),
          ),
        )
        .pipe(
          Effect.flatMap(Schema.decode(Schema.Array(ApprovalModel))),
          Effect.orDie,
          Effect.withSpan(`${REPO_NAME}.findPendingForApprover`, {
            captureStackTrace: false,
          }),
        );

    return {
      ...repo,
      findByBudgetId,
      findPendingForApprover,
    };
  }),
}) {}
