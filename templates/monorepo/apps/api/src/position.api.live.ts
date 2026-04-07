import { HttpApiBuilder } from '@effect/platform';
import { Effect, Layer } from 'effect';

import { withBaseErrorHandlers } from '@opengov/bedrock';
import { withTenantIsolation } from '@opengov/bedrock/server';
import { BudgetBuilderApiV1 } from '@opengov/template-monorepo-api-protocol';
import { PositionService } from '@opengov/template-monorepo-services';

export const PositionApiLive = HttpApiBuilder.group(BudgetBuilderApiV1, 'position', (handlers) =>
  handlers
    .handle('findByBudgetId', ({ path: { budgetId } }) =>
      Effect.flatMap(PositionService, (service) => service.findByBudgetId(budgetId)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    )
    .handle('findById', ({ path: { id } }) =>
      Effect.flatMap(PositionService, (service) => service.findById(id)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    )
    .handle('create', ({ path: { budgetId }, payload }) =>
      Effect.flatMap(PositionService, (service) => service.create(budgetId, payload)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    )
    .handle('update', ({ path: { id }, payload }) =>
      Effect.flatMap(PositionService, (service) => service.update(id, payload)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    )
    .handle('delete', ({ path: { id } }) =>
      Effect.flatMap(PositionService, (service) => service.delete(id)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    ),
).pipe(Layer.provide(PositionService.Default));
