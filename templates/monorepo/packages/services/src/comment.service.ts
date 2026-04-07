import { Effect } from 'effect';

import {
  Authorization,
  EntityContext,
  PlatformPrincipalContext,
} from '@opengov/bedrock';
import {
  type LineItemId,
  CommentModel,
  BudgetPermissions,
} from '@opengov/template-monorepo-domain';
import { CommentRepo } from '@opengov/template-monorepo-repo';

export class CommentService extends Effect.Service<CommentService>()('CommentService', {
  effect: Effect.gen(function* () {
    const repo = yield* CommentRepo;
    return {
      create: Effect.fn(
        function* (lineItemId: LineItemId, create: typeof CommentModel.jsonCreate.Type) {
          const entity = yield* EntityContext;
          const principal = yield* PlatformPrincipalContext;
          return yield* repo.insert(
            CommentModel.insert.make({
              ...create,
              entityId: entity.id,
              lineItemId,
              userId: principal.id,
              ...principal.asCreator(),
            }),
          );
        },
        (eff, lineItemId, create) =>
          eff.pipe(
            Authorization.requiring(BudgetPermissions.Read),
            Effect.withSpan('CommentService.create', { attributes: { lineItemId, create } }),
          ),
      ),
      findByLineItemId: (lineItemId: LineItemId) =>
        repo
          .findByLineItemId(lineItemId)
          .pipe(
            Authorization.requiring(BudgetPermissions.Read),
            Effect.withSpan('CommentService.findByLineItemId', { attributes: { lineItemId } }),
          ),
    };
  }),
  dependencies: [CommentRepo.Default],
}) {}
