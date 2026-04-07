import { PgDrizzle } from '@effect/sql-drizzle/Pg';
import { eq, ilike } from 'drizzle-orm';
import { Effect, Schema } from 'effect';

import { makeRepository } from '@opengov/bedrock/server';
import { CoaAccountModel } from '@opengov/template-monorepo-domain';

import { coaAccounts } from './schema.js';

const REPO_NAME = 'CoaAccountRepo';

export class CoaAccountRepo extends Effect.Service<CoaAccountRepo>()(REPO_NAME, {
  effect: Effect.gen(function* () {
    const repo = yield* makeRepository(CoaAccountModel, coaAccounts, {
      spanPrefix: REPO_NAME,
      idColumn: 'id',
    });

    const drizzle = yield* PgDrizzle;

    const findByAccountString = (accountSegmentFormatted: string) =>
      drizzle
        .select()
        .from(coaAccounts)
        .where(eq(coaAccounts.accountSegmentFormatted, accountSegmentFormatted))
        .pipe(
          Effect.flatMap(Schema.decode(Schema.Array(CoaAccountModel))),
          Effect.orDie,
          Effect.withSpan(`${REPO_NAME}.findByAccountString`, {
            captureStackTrace: false,
          }),
        );

    const searchAccounts = (query: string) =>
      drizzle
        .select()
        .from(coaAccounts)
        .where(ilike(coaAccounts.accountSegmentFormatted, `%${query}%`))
        .pipe(
          Effect.flatMap(Schema.decode(Schema.Array(CoaAccountModel))),
          Effect.orDie,
          Effect.withSpan(`${REPO_NAME}.searchAccounts`, {
            captureStackTrace: false,
          }),
        );

    return {
      ...repo,
      findByAccountString,
      searchAccounts,
    };
  }),
}) {}
