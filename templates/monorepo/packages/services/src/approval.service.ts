import { Effect } from 'effect';

import {
  Authorization,
  mapNotFound,
  PlatformPrincipalContext,
  type PlatformUserId,
} from '@opengov/bedrock';
import {
  type ApprovalId,
  ApprovalModel,
  ApprovalNotFoundError,
  ApprovalPermissions,
  ApprovalStatus,
  type BudgetId,
} from '@opengov/template-monorepo-domain';
import { ApprovalRepo } from '@opengov/template-monorepo-repo';

export class ApprovalService extends Effect.Service<ApprovalService>()('ApprovalService', {
  effect: Effect.gen(function* () {
    const repo = yield* ApprovalRepo;
    return {
      findByBudgetId: (budgetId: BudgetId) =>
        repo
          .findByBudgetId(budgetId)
          .pipe(
            Authorization.requiring(ApprovalPermissions.Read),
            Effect.withSpan('ApprovalService.findByBudgetId', { attributes: { budgetId } }),
          ),
      findPendingForUser: (approverId: PlatformUserId) =>
        repo
          .findPendingForApprover(approverId)
          .pipe(
            Authorization.requiring(ApprovalPermissions.Read),
            Effect.withSpan('ApprovalService.findPendingForUser', { attributes: { approverId } }),
          ),
      approve: Effect.fn(
        function* (id: ApprovalId) {
          const principal = yield* PlatformPrincipalContext;
          return yield* repo.findById(id).pipe(
            mapNotFound(() => new ApprovalNotFoundError({ id })),
            Effect.andThen((previous) =>
              repo.update(
                ApprovalModel.update.make({
                  ...previous,
                  status: ApprovalStatus.Approved,
                  decidedAt: previous.decidedAt,
                  ...principal.asUpdater(),
                  updatedAt: undefined,
                }),
              ),
            ),
          );
        },
        (eff, id) =>
          eff.pipe(
            Authorization.requiring(ApprovalPermissions.Approve),
            Effect.withSpan('ApprovalService.approve', { attributes: { id } }),
          ),
      ),
      reject: Effect.fn(
        function* (id: ApprovalId, comments?: string) {
          const principal = yield* PlatformPrincipalContext;
          return yield* repo.findById(id).pipe(
            mapNotFound(() => new ApprovalNotFoundError({ id })),
            Effect.andThen((previous) =>
              repo.update(
                ApprovalModel.update.make({
                  ...previous,
                  status: ApprovalStatus.Rejected,
                  comments: comments ?? previous.comments,
                  decidedAt: previous.decidedAt,
                  ...principal.asUpdater(),
                  updatedAt: undefined,
                }),
              ),
            ),
          );
        },
        (eff, id, comments) =>
          eff.pipe(
            Authorization.requiring(ApprovalPermissions.Reject),
            Effect.withSpan('ApprovalService.reject', { attributes: { id, comments } }),
          ),
      ),
    };
  }),
  dependencies: [ApprovalRepo.Default],
}) {}
