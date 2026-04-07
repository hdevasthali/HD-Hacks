import { HttpApiEndpoint, HttpApiGroup, HttpApiError, OpenApi } from '@effect/platform';
import { Schema } from 'effect';

import { AuthMiddleware, EntityPathParamsSchema, InfrastructureError } from '@opengov/bedrock';
import {
  CommentModel,
  LineItemIdSchema,
} from '@opengov/template-monorepo-domain';

const CommentLineItemPathParamsSchema = EntityPathParamsSchema.pipe(
  Schema.extend(Schema.Struct({ lineItemId: LineItemIdSchema })),
);

export const CommentApi = HttpApiGroup.make('comment')
  .add(
    HttpApiEndpoint.get('findByLineItemId', '/line-item/:lineItemId')
      .setPath(CommentLineItemPathParamsSchema)
      .addSuccess(Schema.Array(CommentModel.json))
      .annotate(OpenApi.Summary, 'Find Comments by Line Item')
      .annotate(OpenApi.Description, 'Retrieve comments for a line item')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.post('create', '/line-item/:lineItemId')
      .setPath(CommentLineItemPathParamsSchema)
      .setPayload(CommentModel.jsonCreate)
      .addSuccess(CommentModel.json)
      .annotate(OpenApi.Summary, 'Create Comment')
      .annotate(OpenApi.Description, 'Add a comment to a line item')
      .addError(HttpApiError.HttpApiDecodeError)
      .addError(InfrastructureError),
  )
  .middleware(AuthMiddleware)
  .prefix('/comments');
