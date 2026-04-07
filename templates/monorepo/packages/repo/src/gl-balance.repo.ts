import { PgDrizzle } from '@effect/sql-drizzle/Pg';
import { and, eq } from 'drizzle-orm';
import { Effect, Schema } from 'effect';

import { makeRepository } from '@opengov/bedrock/server';
import { ActualModel, type CoaAccountId, type FiscalPeriodId } from '@opengov/template-monorepo-domain';

import { glBalances } from './schema.js';

const REPO_NAME = 'GlBalanceRepo';

export class GlBalanceRepo extends Effect.Service<GlBalanceRepo>()(REPO_NAME, {
  effect: Effect.gen(function* () {
    const repo = yield* makeRepository(ActualModel, glBalances, {
      spanPrefix: REPO_NAME,
      idColumn: 'id',
    });

    const drizzle = yield* PgDrizzle;

    const findByAccountAndPeriod = (coaAccountId: CoaAccountId, fiscalPeriodId: FiscalPeriodId) =>
      drizzle
        .select()
        .from(glBalances)
        .where(
          and(
            eq(glBalances.coaAccountId, coaAccountId),
            eq(glBalances.fiscalPeriodId, fiscalPeriodId),
          ),
        )
        .pipe(
          Effect.flatMap(Schema.decode(Schema.Array(ActualModel))),
          Effect.orDie,
          Effect.withSpan(`${REPO_NAME}.findByAccountAndPeriod`, {
            captureStackTrace: false,
          }),
        );

    return {
      ...repo,
      findByAccountAndPeriod,
    };
  }),
}) {}
