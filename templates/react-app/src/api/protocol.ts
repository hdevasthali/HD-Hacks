import { HttpApi, HttpApiEndpoint, HttpApiGroup, OpenApi } from '@effect/platform';
import { Schema } from 'effect';

// A simple local API definition demonstrating the HttpApi pattern.
// When connecting a real backend, replace this with an import from your
// protocol package (like the monorepo template does).

export const GreetingResponseSchema = Schema.Struct({
  message: Schema.String,
});

export const GreetingApi = HttpApiGroup.make('greeting')
  .add(
    HttpApiEndpoint.get('hello', '/')
      .addSuccess(GreetingResponseSchema)
      .annotate(OpenApi.Summary, 'Say hello')
      .annotate(OpenApi.Description, 'Returns a greeting message'),
  )
  .prefix('/greeting');

export const AppApiV1 = HttpApi.make('AppApiV1').add(GreetingApi).prefix('/api/v1');
