import { HttpApiBuilder } from '@effect/platform';
import { Effect, Layer } from 'effect';

import { withBaseErrorHandlers } from '@opengov/bedrock';
import { withTenantIsolation } from '@opengov/bedrock/server';
import { BudgetBuilderApiV1 } from '@opengov/template-monorepo-api-protocol';
import { BudgetService } from '@opengov/template-monorepo-services';

export const BudgetApiLive = HttpApiBuilder.group(BudgetBuilderApiV1, 'budget', (handlers) =>
  handlers
    .handle('findMany', () =>
      Effect.flatMap(BudgetService, (service) => service.findMany()).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    )
    .handle('findById', ({ path: { id } }) =>
      Effect.flatMap(BudgetService, (service) => service.findById(id)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    )
    .handle('create', ({ payload }) =>
      Effect.flatMap(BudgetService, (service) => service.create(payload)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    )
    .handle('update', ({ path: { id }, payload }) =>
      Effect.flatMap(BudgetService, (service) => service.update(id, payload)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    )
    .handle('delete', ({ path: { id } }) =>
      Effect.flatMap(BudgetService, (service) => service.delete(id)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    )
    .handle('findByFiscalYear', ({ path: { fiscalYear } }) =>
      Effect.flatMap(BudgetService, (service) => service.findByFiscalYear(fiscalYear)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    ),
).pipe(Layer.provide(BudgetService.Default));
