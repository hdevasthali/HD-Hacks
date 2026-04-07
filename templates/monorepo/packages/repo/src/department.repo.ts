import { PgDrizzle } from '@effect/sql-drizzle/Pg';
import { eq } from 'drizzle-orm';
import { Effect, Schema } from 'effect';

import { makeRepository } from '@opengov/bedrock/server';
import { DepartmentModel } from '@opengov/template-monorepo-domain';

import { departments } from './schema.js';

const REPO_NAME = 'DepartmentRepo';

export class DepartmentRepo extends Effect.Service<DepartmentRepo>()(REPO_NAME, {
  effect: Effect.gen(function* () {
    const repo = yield* makeRepository(DepartmentModel, departments, {
      spanPrefix: REPO_NAME,
      idColumn: 'id',
    });

    const drizzle = yield* PgDrizzle;

    const findMany = () =>
      drizzle
        .select()
        .from(departments)
        .pipe(
          Effect.flatMap(Schema.decode(Schema.Array(DepartmentModel))),
          Effect.orDie,
          Effect.withSpan(`${REPO_NAME}.findMany`, {
            captureStackTrace: false,
          }),
        );

    const findByCode = (code: string) =>
      drizzle
        .select()
        .from(departments)
        .where(eq(departments.code, code))
        .pipe(
          Effect.flatMap(Schema.decode(Schema.Array(DepartmentModel))),
          Effect.orDie,
          Effect.withSpan(`${REPO_NAME}.findByCode`, {
            captureStackTrace: false,
          }),
        );

    return {
      ...repo,
      findMany,
      findByCode,
    };
  }),
}) {}
