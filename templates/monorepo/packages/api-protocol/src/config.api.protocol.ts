import { HttpApi, HttpApiEndpoint, HttpApiGroup, HttpApiSchema } from '@effect/platform';
import { Schema } from 'effect';

import { InfrastructureError } from '@opengov/bedrock';

// These are public settings for the browser app. Do not share secrets here.
export const AppConfigResponseSchema = Schema.Struct({
  auth: Schema.Struct({
    clientId: Schema.String,
    domain: Schema.String,
    audience: Schema.String,
  }),
});

export const AppConfigJsResponseSchema = Schema.String.pipe(
  HttpApiSchema.withEncoding({ kind: 'Text', contentType: 'application/javascript' }),
);

export const ConfigApi = HttpApiGroup.make('config')
  .add(
    HttpApiEndpoint.get('appConfigJs', '/app-config.js')
      .addSuccess(AppConfigJsResponseSchema)
      .addError(InfrastructureError),
  )
  .add(
    HttpApiEndpoint.get('appConfig', '/app-config.json')
      .addSuccess(AppConfigResponseSchema)
      .addError(InfrastructureError),
  );

// Separate HttpApi from BudgetBuilderApiV1 — config endpoints are public
// (no EntityMiddleware or AuthMiddleware).
export const ConfigApiV1 = HttpApi.make('ConfigApiV1')
  .add(ConfigApi)
  .prefix('/api/budget-builder/v1');
