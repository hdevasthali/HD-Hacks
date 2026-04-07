import { Effect } from 'effect';

import {
  Authorization,
  EntityContext,
  mapNotFound,
  PlatformPrincipalContext,
} from '@opengov/bedrock';
import {
  type BudgetId,
  type LineItemId,
  LineItemModel,
  LineItemNotFoundError,
  LineItemPermissions,
} from '@opengov/template-monorepo-domain';
import { LineItemRepo } from '@opengov/template-monorepo-repo';

export class LineItemService extends Effect.Service<LineItemService>()('LineItemService', {
  effect: Effect.gen(function* () {
    const repo = yield* LineItemRepo;
    return {
      create: Effect.fn(
        function* (budgetId: BudgetId, create: typeof LineItemModel.jsonCreate.Type) {
          const entity = yield* EntityContext;
          const principal = yield* PlatformPrincipalContext;
          return yield* repo.insert(
            LineItemModel.insert.make({
              ...create,
              entityId: entity.id,
              budgetId,
              ...principal.asCreator(),
            }),
          );
        },
        (eff, budgetId, create) =>
          eff.pipe(
            Authorization.requiring(LineItemPermissions.Create),
            Effect.withSpan('LineItemService.create', { attributes: { budgetId, create } }),
          ),
      ),
      update: Effect.fn(
        function* (id: LineItemId, update: typeof LineItemModel.jsonUpdate.Type) {
          const principal = yield* PlatformPrincipalContext;
          return yield* repo.findById(id).pipe(
            mapNotFound(() => new LineItemNotFoundError({ id })),
            Effect.andThen((previous) =>
              repo.update(
                LineItemModel.update.make({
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
            Authorization.requiring(LineItemPermissions.Update),
            Effect.withSpan('LineItemService.update', { attributes: { id, update } }),
          ),
      ),
      delete: (id: LineItemId) =>
        repo
          .delete(id)
          .pipe(
            Authorization.requiring(LineItemPermissions.Delete),
            Effect.withSpan('LineItemService.delete', { attributes: { id } }),
          ),
      findById: (id: LineItemId) =>
        repo.findById(id).pipe(
          mapNotFound(() => new LineItemNotFoundError({ id })),
          Authorization.requiring(LineItemPermissions.Read),
          Effect.withSpan('LineItemService.findById', { attributes: { id } }),
        ),
      findByBudgetId: (budgetId: BudgetId) =>
        repo
          .findByBudgetId(budgetId)
          .pipe(
            Authorization.requiring(LineItemPermissions.Read),
            Effect.withSpan('LineItemService.findByBudgetId', { attributes: { budgetId } }),
          ),
    };
  }),
  dependencies: [LineItemRepo.Default],
}) {}
