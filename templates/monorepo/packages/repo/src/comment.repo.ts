import { PgDrizzle } from '@effect/sql-drizzle/Pg';
import { eq } from 'drizzle-orm';
import { Effect, Schema } from 'effect';

import { makeRepository } from '@opengov/bedrock/server';
import { CommentModel, type LineItemId } from '@opengov/template-monorepo-domain';

import { lineItemComments } from './schema.js';

const REPO_NAME = 'CommentRepo';

export class CommentRepo extends Effect.Service<CommentRepo>()(REPO_NAME, {
  effect: Effect.gen(function* () {
    const repo = yield* makeRepository(CommentModel, lineItemComments, {
      spanPrefix: REPO_NAME,
      idColumn: 'id',
    });

    const drizzle = yield* PgDrizzle;

    const findByLineItemId = (lineItemId: LineItemId) =>
      drizzle
        .select()
        .from(lineItemComments)
        .where(eq(lineItemComments.lineItemId, lineItemId))
        .pipe(
          Effect.flatMap(Schema.decode(Schema.Array(CommentModel))),
          Effect.orDie,
          Effect.withSpan(`${REPO_NAME}.findByLineItemId`, {
            captureStackTrace: false,
          }),
        );

    return {
      ...repo,
      findByLineItemId,
    };
  }),
}) {}
