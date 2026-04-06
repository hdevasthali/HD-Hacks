import { HttpApi, OpenApi } from '@effect/platform';

import { EntityMiddleware } from '@opengov/bedrock';

import { TodoApi } from './todo.api.protocol';

export const ExampleApiV1 = HttpApi.make('ExampleApiV1')
  .add(TodoApi)
  // Middlware is needed at this level rather than higher up to have access to
  // the request context
  .middleware(EntityMiddleware)
  .prefix('/api/template-monorepo/v1/:entitySlug');

export { ConfigApiV1 } from './config.api.protocol';

export const makeOpenApiSpec = () => OpenApi.fromApi(ExampleApiV1);
