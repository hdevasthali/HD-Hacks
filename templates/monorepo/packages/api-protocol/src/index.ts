import { HttpApi, OpenApi } from '@effect/platform';

import { EntityMiddleware } from '@opengov/bedrock';

import { BudgetApi } from './budget.api.protocol';
import { LineItemApi } from './line-item.api.protocol';
import { ReferenceDataApi } from './reference-data.api.protocol';
import { ApprovalApi } from './approval.api.protocol';
import { PositionApi } from './position.api.protocol';
import { CommentApi } from './comment.api.protocol';

export const BudgetBuilderApiV1 = HttpApi.make('BudgetBuilderApiV1')
  .add(BudgetApi)
  .add(LineItemApi)
  .add(ReferenceDataApi)
  .add(ApprovalApi)
  .add(PositionApi)
  .add(CommentApi)
  .middleware(EntityMiddleware)
  .prefix('/api/budget-builder/v1/:entitySlug');

export { ConfigApiV1 } from './config.api.protocol';

export { BudgetApi } from './budget.api.protocol';
export { LineItemApi } from './line-item.api.protocol';
export { ReferenceDataApi } from './reference-data.api.protocol';
export { ApprovalApi } from './approval.api.protocol';
export { PositionApi } from './position.api.protocol';
export { CommentApi } from './comment.api.protocol';

export const makeOpenApiSpec = () => OpenApi.fromApi(BudgetBuilderApiV1);
