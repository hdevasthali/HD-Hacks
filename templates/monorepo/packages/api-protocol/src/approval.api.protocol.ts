import { HttpApiEndpoint, HttpApiGroup, HttpApiError, OpenApi } from '@effect/platform';
import { Schema } from 'effect';

import { AuthMiddleware, EntityPathParamsSchema, InfrastructureError } from '@opengov/bedrock';
import {
  ApprovalIdSchema,
  ApprovalModel,
  ApprovalNotFoundError,
  BudgetIdSchema,
} from '@opengov/template-monorepo-domain';

const ApprovalPathParamsSchema = EntityPathParamsSchema.pipe(
  Schema.extend(Schema.Struct({ id: ApprovalIdSchema })),
);

const ApprovalBudgetPathParamsSchema = EntityPathParamsSchema.pipe(
  Schema.extend(Schema.Struct({ budgetId: BudgetIdSchema })),
);

export const ApprovalRejectPayload = Schema.Struct({
  comments: Schema.optionalWith(Schema.String, { as: 'Option' }),
});

export const ApprovalApi = HttpApiGroup.make('approval')
  .add(
    HttpApiEndpoint.get('findByBudgetId', '/budget/:budgetId')
      .setPath(ApprovalBudgetPathParamsSchema)
      .addSuccess(Schema.Array(ApprovalModel.json))
      .annotate(OpenApi.Summary, 'Find Approvals by Budget')
      .annotate(OpenApi.Description, 'Retrieve approvals for a budget')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.post('approve', '/:id/approve')
      .setPath(ApprovalPathParamsSchema)
      .addSuccess(ApprovalModel.json)
      .annotate(OpenApi.Summary, 'Approve')
      .annotate(OpenApi.Description, 'Approve a pending approval')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(ApprovalNotFoundError)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.post('reject', '/:id/reject')
      .setPath(ApprovalPathParamsSchema)
      .setPayload(ApprovalRejectPayload)
      .addSuccess(ApprovalModel.json)
      .annotate(OpenApi.Summary, 'Reject')
      .annotate(OpenApi.Description, 'Reject a pending approval')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(ApprovalNotFoundError)
      .addError(InfrastructureError),
  )
  .middleware(AuthMiddleware)
  .prefix('/approvals');
