import { HttpApiSchema } from '@effect/platform';
import { Model } from '@effect/sql';
import { Schema } from 'effect';

import { authorshipModelFields, EntityIdSchema, PlatformUserIdSchema } from '@opengov/bedrock';

import { LineItemIdSchema } from './line-item';

export const CommentIdSchema = Schema.UUID.pipe(Schema.brand('CommentId'));
export type CommentId = typeof CommentIdSchema.Type;

export class CommentModel extends Model.Class<CommentModel>('CommentModel')({
  id: Model.Generated(CommentIdSchema),
  entityId: Model.GeneratedByApp(EntityIdSchema),
  lineItemId: LineItemIdSchema,
  userId: PlatformUserIdSchema,
  comment: Schema.Trim.pipe(Schema.nonEmptyString()),
  parentCommentId: Schema.NullOr(CommentIdSchema),
  ...authorshipModelFields,
}) {}

export class CommentNotFoundError extends Schema.TaggedError<CommentNotFoundError>()(
  'CommentNotFoundError',
  {
    id: CommentIdSchema,
  },
  HttpApiSchema.annotations({
    status: 404,
    description: 'Comment not found',
  }),
) {}
