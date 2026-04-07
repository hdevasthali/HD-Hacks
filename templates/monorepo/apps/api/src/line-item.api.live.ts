import { HttpApiBuilder } from '@effect/platform';
import { Effect, Layer } from 'effect';

import { withBaseErrorHandlers } from '@opengov/bedrock';
import { withTenantIsolation } from '@opengov/bedrock/server';
import { BudgetBuilderApiV1 } from '@opengov/template-monorepo-api-protocol';
import { LineItemService } from '@opengov/template-monorepo-services';

export const LineItemApiLive = HttpApiBuilder.group(BudgetBuilderApiV1, 'lineItem', (handlers) =>
  handlers
    .handle('findByBudgetId', ({ path: { budgetId } }) =>
      Effect.flatMap(LineItemService, (service) => service.findByBudgetId(budgetId)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    )
    .handle('findById', ({ path: { id } }) =>
      Effect.flatMap(LineItemService, (service) => service.findById(id)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    )
    .handle('create', ({ path: { budgetId }, payload }) =>
      Effect.flatMap(LineItemService, (service) => service.create(budgetId, payload)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    )
    .handle('update', ({ path: { id }, payload }) =>
      Effect.flatMap(LineItemService, (service) => service.update(id, payload)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    )
    .handle('delete', ({ path: { id } }) =>
      Effect.flatMap(LineItemService, (service) => service.delete(id)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    ),
).pipe(Layer.provide(LineItemService.Default));
