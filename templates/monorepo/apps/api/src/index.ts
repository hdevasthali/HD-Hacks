import { HttpApiSwagger, HttpLayerRouter, HttpServerResponse } from '@effect/platform';
import { Layer } from 'effect';

import { PlatformAccessControl, PlatformUserAuthorization } from '@opengov/bedrock';
import {
  AuthMiddlewareLiveDefault,
  EntityMiddlewareFromSlugInPath,
  EntityService,
} from '@opengov/bedrock/server';
import {
  ExampleApiV1,
  ConfigApiV1,
  makeOpenApiSpec,
} from '@opengov/template-monorepo-api-protocol';
import { PLATFORM_CLAIM_DOMAIN } from '@opengov/template-monorepo-domain';

import { ConfigApiLive } from './config.api.live';
import { TodoApiLive } from './todo.api.live';

const AuthLive = PlatformUserAuthorization.layerConfig({ domain: PLATFORM_CLAIM_DOMAIN }).pipe(
  Layer.provideMerge(PlatformAccessControl.Default),
);

const middleware = Layer.mergeAll(
  EntityMiddlewareFromSlugInPath({ prefix: '/api/template-monorepo/v1/' }),
  AuthMiddlewareLiveDefault,
);

const routes = Layer.mergeAll(TodoApiLive);
const ApiRoutes = HttpLayerRouter.addHttpApi(ExampleApiV1).pipe(
  Layer.provide(routes),
  Layer.provideMerge(AuthLive),
  Layer.provideMerge(middleware),
  Layer.provideMerge(EntityService.Default),
);

// Config API routes — public, no auth/entity middleware
const ConfigApiRoutes = HttpLayerRouter.addHttpApi(ConfigApiV1).pipe(Layer.provide(ConfigApiLive));

const DocsRoutes = HttpApiSwagger.layerHttpLayerRouter({
  path: '/api/template-monorepo/v1/docs',
  api: ExampleApiV1,
});
const HealthRoutes = HttpLayerRouter.add(
  'GET',
  '/health',
  HttpServerResponse.json({ status: 'ok' }),
);

const OpenApiSpecRoutes = HttpLayerRouter.add(
  'GET',
  '/api/template-monorepo/v1/openapi.json',
  HttpServerResponse.json(makeOpenApiSpec),
);

// The order here matters: we don't want the middleware provided with the API to
// the docs, because that makes them inaccessible without entity/auth.
export const ExampleApiV1Live = Layer.mergeAll(
  ApiRoutes,
  ConfigApiRoutes,
  DocsRoutes,
  HealthRoutes,
  OpenApiSpecRoutes,
);
