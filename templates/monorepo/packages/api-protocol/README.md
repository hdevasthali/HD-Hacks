# @opengov/template-monorepo-api-protocol

Definition of the template-monorepo API.

API definitions should use the `json`, `jsonCreate` and `jsonUpdate`
schemas derived from the `Model`s in `@opengov/template-monorepo-domain`.

These schemas not only drive the types of the payloads, and success and error
responses, but also the runtime transformations between the JSON from/to the
HTTP layer and the internal representation in our app.

If you want to change the types or values of the payloads and responses, change
the `Model` itself. The `Model` methods such as `Model.Field` and
`Model.fieldEvolve` provide fine-grained control per schema.

## OpenAPI

This package exports `makeOpenApiSpec` to derive the OpenAPI spec from the API
definition.

You may write it into a file via `bun run generate:openapi > openapi.json`.
You can use this or use similar code to pregenerate the file and serve it
statically, or to generate it during CI to register in a catalog.
