import { Effect } from 'effect';

import {
  Authorization,
  mapNotFound,
} from '@opengov/bedrock';
import {
  type DepartmentId,
  DepartmentNotFoundError,
  BudgetPermissions,
} from '@opengov/template-monorepo-domain';
import { DepartmentRepo } from '@opengov/template-monorepo-repo';

export class DepartmentService extends Effect.Service<DepartmentService>()('DepartmentService', {
  effect: Effect.gen(function* () {
    const repo = yield* DepartmentRepo;
    return {
      findMany: () =>
        repo
          .findMany()
          .pipe(
            Authorization.requiring(BudgetPermissions.Read),
            Effect.withSpan('DepartmentService.findMany'),
          ),
      findById: (id: DepartmentId) =>
        repo.findById(id).pipe(
          mapNotFound(() => new DepartmentNotFoundError({ id })),
          Authorization.requiring(BudgetPermissions.Read),
          Effect.withSpan('DepartmentService.findById', { attributes: { id } }),
        ),
    };
  }),
  dependencies: [DepartmentRepo.Default],
}) {}
