import { Effect } from 'effect';

import {
  Authorization,
  EntityContext,
  mapNotFound,
  PlatformPrincipalContext,
} from '@opengov/bedrock';
import {
  type BudgetId,
  BudgetModel,
  BudgetNotFoundError,
  BudgetPermissions,
} from '@opengov/template-monorepo-domain';
import { BudgetRepo } from '@opengov/template-monorepo-repo';

export class BudgetService extends Effect.Service<BudgetService>()('BudgetService', {
  effect: Effect.gen(function* () {
    const repo = yield* BudgetRepo;
    return {
      create: Effect.fn(
        function* (create: typeof BudgetModel.jsonCreate.Type) {
          const entity = yield* EntityContext;
          const principal = yield* PlatformPrincipalContext;
          return yield* repo.insert(
            BudgetModel.insert.make({
              ...create,
              entityId: entity.id,
              ...principal.asCreator(),
            }),
          );
        },
        (eff, create) =>
          eff.pipe(
            Authorization.requiring(BudgetPermissions.Create),
            Effect.withSpan('BudgetService.create', { attributes: { create } }),
          ),
      ),
      update: Effect.fn(
        function* (id: BudgetId, update: typeof BudgetModel.jsonUpdate.Type) {
          const principal = yield* PlatformPrincipalContext;
          return yield* repo.findById(id).pipe(
            mapNotFound(() => new BudgetNotFoundError({ id })),
            Effect.andThen((previous) =>
              repo.update(
                BudgetModel.update.make({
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
            Authorization.requiring(BudgetPermissions.Update),
            Effect.withSpan('BudgetService.update', { attributes: { id, update } }),
          ),
      ),
      delete: (id: BudgetId) =>
        repo
          .delete(id)
          .pipe(
            Authorization.requiring(BudgetPermissions.Delete),
            Effect.withSpan('BudgetService.delete', { attributes: { id } }),
          ),
      findById: (id: BudgetId) =>
        repo.findById(id).pipe(
          mapNotFound(() => new BudgetNotFoundError({ id })),
          Authorization.requiring(BudgetPermissions.Read),
          Effect.withSpan('BudgetService.findById', { attributes: { id } }),
        ),
      findMany: () =>
        repo
          .findMany()
          .pipe(
            Authorization.requiring(BudgetPermissions.Read),
            Effect.withSpan('BudgetService.findMany'),
          ),
      findByFiscalYear: (fiscalYear: number) =>
        repo
          .findByFiscalYear(fiscalYear)
          .pipe(
            Authorization.requiring(BudgetPermissions.Read),
            Effect.withSpan('BudgetService.findByFiscalYear', { attributes: { fiscalYear } }),
          ),
    };
  }),
  dependencies: [BudgetRepo.Default],
}) {}
