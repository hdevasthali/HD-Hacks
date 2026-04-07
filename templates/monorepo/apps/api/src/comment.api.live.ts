import { HttpApiBuilder } from '@effect/platform';
import { Effect, Layer } from 'effect';

import { withBaseErrorHandlers } from '@opengov/bedrock';
import { withTenantIsolation } from '@opengov/bedrock/server';
import { BudgetBuilderApiV1 } from '@opengov/template-monorepo-api-protocol';
import { CommentService } from '@opengov/template-monorepo-services';

export const CommentApiLive = HttpApiBuilder.group(BudgetBuilderApiV1, 'comment', (handlers) =>
  handlers
    .handle('findByLineItemId', ({ path: { lineItemId } }) =>
      Effect.flatMap(CommentService, (service) => service.findByLineItemId(lineItemId)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    )
    .handle('create', ({ path: { lineItemId }, payload }) =>
      Effect.flatMap(CommentService, (service) => service.create(lineItemId, payload)).pipe(
        withTenantIsolation,
        withBaseErrorHandlers,
      ),
    ),
).pipe(Layer.provide(CommentService.Default));
