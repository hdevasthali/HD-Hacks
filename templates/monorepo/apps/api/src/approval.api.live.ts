import { HttpApiBuilder } from '@effect/platform';
import { Effect, Layer, Option } from 'effect';

import { withBaseErrorHandlers } from '@opengov/bedrock';
import { withTenantIsolation } from '@opengov/bedrock/server';
import { BudgetBuilderApiV1 } from '@opengov/template-monorepo-api-protocol';
import { ApprovalService } from '@opengov/template-monorepo-services';

export const ApprovalApiLive = HttpApiBuilder.group(BudgetBuilderApiV1, 'approval', (handlers) =>
  handlers
    .handle('findByBudgetId', ({ path: { budgetId } }) =>
      Effect.flatMap(ApprovalService, (service) => service.findByBudgetId(budgetId)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    )
    .handle('approve', ({ path: { id } }) =>
      Effect.flatMap(ApprovalService, (service) => service.approve(id)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    )
    .handle('reject', ({ path: { id }, payload }) =>
      Effect.flatMap(ApprovalService, (service) =>
        service.reject(id, Option.getOrUndefined(payload.comments)),
      ).pipe(withTenantIsolation, withBaseErrorHandlers),
    ),
).pipe(Layer.provide(ApprovalService.Default));
