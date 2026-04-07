import { Effect } from 'effect';

import {
  Authorization,
  EntityContext,
  mapNotFound,
  PlatformPrincipalContext,
} from '@opengov/bedrock';
import {
  type BudgetId,
  type PositionId,
  PositionModel,
  PositionNotFoundError,
  PositionPermissions,
} from '@opengov/template-monorepo-domain';
import { PositionRepo } from '@opengov/template-monorepo-repo';

export class PositionService extends Effect.Service<PositionService>()('PositionService', {
  effect: Effect.gen(function* () {
    const repo = yield* PositionRepo;
    return {
      create: Effect.fn(
        function* (budgetId: BudgetId, create: typeof PositionModel.jsonCreate.Type) {
          const entity = yield* EntityContext;
          const principal = yield* PlatformPrincipalContext;
          return yield* repo.insert(
            PositionModel.insert.make({
              ...create,
              entityId: entity.id,
              budgetId,
              ...principal.asCreator(),
            }),
          );
        },
        (eff, budgetId, create) =>
          eff.pipe(
            Authorization.requiring(PositionPermissions.Create),
            Effect.withSpan('PositionService.create', { attributes: { budgetId, create } }),
          ),
      ),
      update: Effect.fn(
        function* (id: PositionId, update: typeof PositionModel.jsonUpdate.Type) {
          const principal = yield* PlatformPrincipalContext;
          return yield* repo.findById(id).pipe(
            mapNotFound(() => new PositionNotFoundError({ id })),
            Effect.andThen((previous) =>
              repo.update(
                PositionModel.update.make({
                  ...previous,
                  ...update,
                  ...principal.asUpdater(),
                  updatedAt: undefined,
                }),
              ),
            ),
          );
        },
        (eff, id, update) =>
          eff.pipe(
            Authorization.requiring(PositionPermissions.Update),
            Effect.withSpan('PositionService.update', { attributes: { id, update } }),
          ),
      ),
      delete: (id: PositionId) =>
        repo
          .delete(id)
          .pipe(
            Authorization.requiring(PositionPermissions.Delete),
            Effect.withSpan('PositionService.delete', { attributes: { id } }),
          ),
      findById: (id: PositionId) =>
        repo.findById(id).pipe(
          mapNotFound(() => new PositionNotFoundError({ id })),
          Authorization.requiring(PositionPermissions.Read),
          Effect.withSpan('PositionService.findById', { attributes: { id } }),
        ),
      findByBudgetId: (budgetId: BudgetId) =>
        repo
          .findByBudgetId(budgetId)
          .pipe(
            Authorization.requiring(PositionPermissions.Read),
            Effect.withSpan('PositionService.findByBudgetId', { attributes: { budgetId } }),
          ),
    };
  }),
  dependencies: [PositionRepo.Default],
}) {}
