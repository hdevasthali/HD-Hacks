# @opengov/template-monorepo-api-live

Implementation of the template-monorepo API.

The implementation should generally be thin, with most logic being delegated to
the `@opengov/template-monorepo-services` package. This ensures discoverability
and reusability.

The implementation must follow the API definition from the
`@opengov/template-monorepo-api-protocol` package. This is enforced via
TypeScript. Do not use `any` or type assertions to escape this very important
guardrail.

To update the types and runtime values, modify the `json`, `jsonCreate` and
`jsonUpdate` schemas derived from the `Model`s in
`@opengov/template-monorepo-domain`. The `Model` methods such as `Model.Field`
and `Model.fieldEvolve` provide fine-grained control per field and schema.

## OpenAPI

An OpenAPI spec is derived from the API protocol automatically, and so it is
always up to date.

- Swagger is served at `/api/template-monorepo/v1/docs`
- OpenAPI spec is served at `/api/template-monorepo/v1/openapi.json`
- The `@opengov/template-monorepo-api-protocol` package provides a script to
  write the OpenAPI JSON to stdout. E.g
  `bun run generate:openapi > openapi.json`.
