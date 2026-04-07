import { HttpApiSwagger, HttpLayerRouter, HttpServerResponse } from '@effect/platform';
import { Effect, Layer } from 'effect';

import { PlatformAccessControl, PlatformUserAuthorization } from '@opengov/bedrock';
import {
  AuthMiddlewareLiveDefault,
  EntityMiddlewareFromSlugInPath,
  EntityService,
} from '@opengov/bedrock/server';
import {
  BudgetBuilderApiV1,
  ConfigApiV1,
  makeOpenApiSpec,
} from '@opengov/template-monorepo-api-protocol';
import { PLATFORM_CLAIM_DOMAIN } from '@opengov/template-monorepo-domain';

import { ApprovalApiLive } from './approval.api.live';
import { BudgetApiLive } from './budget.api.live';
import { CommentApiLive } from './comment.api.live';
import { ConfigApiLive } from './config.api.live';
import { LineItemApiLive } from './line-item.api.live';
import { PositionApiLive } from './position.api.live';
import { ReferenceDataApiLive } from './reference-data.api.live';

// --- Dev mode auth bypass ---
const DEV_MODE = process.env.DEV_AUTH_BYPASS === 'true';

import {
  AuthMiddleware,
  Authorization,
  EntityContext,
  EntityIdSchema,
  EntityMiddleware,
  PlatformUserPrincipalSchema,
} from '@opengov/bedrock';
import type { PlatformApiKeySecurity } from '@opengov/bedrock';
import { HttpServerRequest } from '@effect/platform';
import { Schema } from 'effect';

const devPrincipal = PlatformUserPrincipalSchema.make({
  id: '00000000-0000-0000-0000-000000000001' as any,
  urn: 'urn:opengov:platform:user/00000000-0000-0000-0000-000000000001',
  email: 'dev@localhost',
});

const DevAuthMiddlewareLive = Layer.succeed(AuthMiddleware, {
  platformApiKey: () => Effect.succeed(devPrincipal),
  platformBearerToken: () => Effect.succeed(devPrincipal),
} as unknown as PlatformApiKeySecurity);
// Dev entity middleware: extracts UUID from path directly, no Platform API call
const DevEntityMiddlewareLive = Layer.succeed(
  EntityMiddleware,
  Effect.gen(function* () {
    const request = yield* HttpServerRequest.HttpServerRequest;
    const match = request.url.match(
      /\/api\/budget-builder\/v1\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/,
    );
    if (!match?.[1]) {
      return yield* Effect.die('No entity UUID found in URL');
    }
    const entityId = Schema.decodeSync(EntityIdSchema)(match[1]);
    return EntityContext.of({ id: entityId });
  }) as any,
);
// --- End dev mode auth bypass ---

const DevAuthorizationLive = Layer.succeed(Authorization, {
  can: () => Effect.succeed(true),
  require: () => Effect.void,
} as unknown as Authorization['Type']);

const AuthLive = DEV_MODE
  ? DevAuthorizationLive
  : PlatformUserAuthorization.layerConfig({ domain: PLATFORM_CLAIM_DOMAIN }).pipe(
      Layer.provideMerge(PlatformAccessControl.Default),
    );

const middleware = Layer.mergeAll(
  DEV_MODE
    ? DevEntityMiddlewareLive
    : EntityMiddlewareFromSlugInPath({ prefix: '/api/budget-builder/v1/' }),
  DEV_MODE ? DevAuthMiddlewareLive : AuthMiddlewareLiveDefault,
);

const routes = Layer.mergeAll(
  BudgetApiLive,
  LineItemApiLive,
  ReferenceDataApiLive,
  ApprovalApiLive,
  PositionApiLive,
  CommentApiLive,
);
const ApiRoutesBase = HttpLayerRouter.addHttpApi(BudgetBuilderApiV1).pipe(
  Layer.provide(routes),
  Layer.provideMerge(AuthLive),
  Layer.provideMerge(middleware),
);
const ApiRoutes = DEV_MODE
  ? ApiRoutesBase
  : ApiRoutesBase.pipe(Layer.provideMerge(EntityService.Default));

// Config API routes — public, no auth/entity middleware
const ConfigApiRoutes = HttpLayerRouter.addHttpApi(ConfigApiV1).pipe(Layer.provide(ConfigApiLive));

const DocsRoutes = HttpApiSwagger.layerHttpLayerRouter({
  path: '/api/budget-builder/v1/docs',
  api: BudgetBuilderApiV1,
});
const HealthRoutes = HttpLayerRouter.add(
  'GET',
  '/health',
  HttpServerResponse.json({ status: 'ok' }),
);

const OpenApiSpecRoutes = HttpLayerRouter.add(
  'GET',
  '/api/budget-builder/v1/openapi.json',
  HttpServerResponse.json(makeOpenApiSpec),
);

// The order here matters: we don't want the middleware provided with the API to
// the docs, because that makes them inaccessible without entity/auth.
export const BudgetBuilderApiV1Live = Layer.mergeAll(
  ApiRoutes,
  ConfigApiRoutes,
  DocsRoutes,
  HealthRoutes,
  OpenApiSpecRoutes,
);
