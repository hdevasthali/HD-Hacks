import { HttpApiMiddleware, HttpApiSchema, HttpApiSecurity, OpenApi } from '@effect/platform';
import { Context, Data, Schema } from 'effect';

import { PlatformPrincipalContext } from './platform-auth';

export class JwtLookupError extends Schema.TaggedError<JwtLookupError>()('JwtLookupError', {
  message: Schema.String,
  cause: Schema.Unknown.pipe(Schema.optional),
}) {
  static fromCause = (message: string) => (cause: unknown) =>
    new JwtLookupError({ message, cause });
}

export const Auth0JwtPayloadSchema = Schema.Record({
  key: Schema.String,
  value: Schema.Unknown,
}).pipe(
  Schema.extend(
    Schema.Struct({
      iss: Schema.String.pipe(Schema.optional),
      aud: Schema.Union(Schema.Array(Schema.String).pipe(Schema.mutable), Schema.String).pipe(
        Schema.optional,
      ),
      sub: Schema.String.pipe(Schema.optional),
      exp: Schema.Number.pipe(Schema.optional),
      nbf: Schema.Number.pipe(Schema.optional),
      iat: Schema.Number.pipe(Schema.optional),
      jti: Schema.String.pipe(Schema.optional),
      user_id: Schema.String.pipe(Schema.optional),
      name: Schema.String,
      given_name: Schema.String,
      family_name: Schema.String,
      email: Schema.String,
      email_verified: Schema.String.pipe(Schema.optional),
    }),
  ),
);

export const OpenGovJwtPayloadSchema = Auth0JwtPayloadSchema.pipe(
  Schema.extend(
    Schema.Struct({
      'https://opengov.com/urn': Schema.String,
      email: Schema.String,
      name: Schema.String,
      given_name: Schema.String,
      family_name: Schema.String,
      'https://opengov.com/platform_user': Schema.Struct({
        delphius_role: Schema.String,
        id: Schema.Number,
        uuid: Schema.String,
      }),
      'https://opengov.com/primary_entity': Schema.Struct({
        entity_id: Schema.Number,
        subdomain: Schema.String,
        uuid: Schema.String,
      }),
    }),
  ),
);

export class AuthInternalError extends Data.TaggedError('AuthInternalError')<{
  readonly cause: unknown;
}> {
  static readonly fromCause = (cause: unknown) => new AuthInternalError({ cause });
}

export class AuthError extends Schema.TaggedError<AuthError>('AuthError')(
  'AuthError',
  {
    cause: Schema.Unknown.pipe(Schema.optional),
  },
  HttpApiSchema.annotations({ status: 401 }),
) {}

export class AuthMiddleware extends HttpApiMiddleware.Tag<AuthMiddleware>()('AuthMiddleware', {
  failure: AuthError,
  security: {
    platformApiKey: HttpApiSecurity.apiKey({ key: 'Authorization', in: 'header' }).pipe(
      HttpApiSecurity.annotate(OpenApi.Description, 'OpenGov Platform API Key'),
    ),
    platformBearerToken: HttpApiSecurity.bearer,
  },
  provides: PlatformPrincipalContext,
}) {}

export type PlatformApiKeySecurity = HttpApiMiddleware.HttpApiMiddlewareSecurity<
  typeof AuthMiddleware.security,
  Context.Tag.Service<typeof PlatformPrincipalContext>,
  AuthError
>;
