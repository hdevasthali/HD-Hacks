# @opengov/bedrock

## 2.1.0

### Minor Changes

- [#99](https://github.com/OpenGov/bedrock/pull/99) [`9e8e1ee`](https://github.com/OpenGov/bedrock/commit/9e8e1eeea206275d623e2943990ef86377c6f98f) Thanks [@kkirdat-opengov](https://github.com/kkirdat-opengov)! - Add `HttpMetricsMiddleware` for hand-rolled HTTP RED metrics

  Introduces `HttpMetricsMiddleware` exported from `@opengov/bedrock/server`. This middleware records two metrics for every request matching a route using Effect's Metric API:

  - `http_server_requests_total` (counter) — tagged with method, route, status
  - `http_server_request_duration_ms` (histogram) — tagged with method, route, status

  Route patterns are captured directly from `RouteContext`, preserving parameter names (e.g., `/v1/payments/:paymentId/detail`) and supporting any parameter type—not just UUIDs. Unmatched requests (`RouteNotFound`) are excluded from metrics.

  Bucket boundaries default to exponential (1, 2, 4, … 16384ms) but can be customized via `MetricBoundaries`:

  ```ts
  import { HttpMetricsMiddleware } from "@opengov/bedrock/server";
  import { MetricBoundaries } from "effect";

  // Default boundaries
  const ServerLive = HttpLayerRouter.serve(
    AppLive.pipe(Layer.provideMerge(HttpMetricsMiddleware.Default.layer))
  ).pipe(Layer.provide(HttpServerLayer));

  // Custom boundaries
  const ServerLive = HttpLayerRouter.serve(
    AppLive.pipe(
      Layer.provideMerge(
        HttpMetricsMiddleware.fromConfig({
          boundaries: MetricBoundaries.fromIterable([
            5, 10, 25, 50, 100, 250, 500, 1000,
          ]),
        }).layer
      )
    )
  ).pipe(Layer.provide(HttpServerLayer));
  ```

### Patch Changes

- [#86](https://github.com/OpenGov/bedrock/pull/86) [`a244643`](https://github.com/OpenGov/bedrock/commit/a2446436f430300d6f159ddf12a2d7a0b86a307c) Thanks [@kiliancs](https://github.com/kiliancs)! - Bump `effect` to ^3.20.1 (allows 3.21+ per semver).

  Reason: [Effect 3.20 security update](https://effect.website/blog/effect-3-20-security-update/).

## 2.0.0

### Major Changes

- [#75](https://github.com/OpenGov/bedrock/pull/75) [`d6553a1`](https://github.com/OpenGov/bedrock/commit/d6553a18f0d3f051635b2e2249d14d1e97e131de) Thanks [@kiliancs](https://github.com/kiliancs)! - Breaking: use Authorization header for API Key auth

  Accepted formats:

  - `Authorization: Token <API_KEY>`
  - `Authorization: Token token=<API_KEY>`

  No longer accepted:

  - `Token: API_KEY`

### Patch Changes

- [#75](https://github.com/OpenGov/bedrock/pull/75) [`983da86`](https://github.com/OpenGov/bedrock/commit/983da86d43749659dfd4511f0094bf4f23aa8e99) Thanks [@kiliancs](https://github.com/kiliancs)! - Add sampleOne test util to generates a single sample out of a Schema

## 1.3.1

### Patch Changes

- [#82](https://github.com/OpenGov/bedrock/pull/82) [`1f5e544`](https://github.com/OpenGov/bedrock/commit/1f5e54455df6c5f90e8aeee00d46aea2441909ec) Thanks [@akshaydesaiog](https://github.com/akshaydesaiog)! - Use Platform Entity API instead of Delphius v3 for entity resolution.

  The default `EntityService` uses `/api/entity/v1/entities/` instead of `/api/v3/entities/`.

  This follows [guidelines](https://opengovinc.atlassian.net/wiki/spaces/AC/pages/3757539369/Deprecation+of+Delphius+Entity+APIs) from Access Control.

- [#80](https://github.com/OpenGov/bedrock/pull/80) [`2e4123d`](https://github.com/OpenGov/bedrock/commit/2e4123d935b10dd6de702a80e6d88cead25bc59c) Thanks [@kiliancs](https://github.com/kiliancs)! - Prevent error when CORS is disabled

## 1.3.0

### Minor Changes

- [#68](https://github.com/OpenGov/bedrock/pull/68) [`41db9e4`](https://github.com/OpenGov/bedrock/commit/41db9e4c3a9bab5108046bf7d91dc49427b7e1aa) Thanks [@kiliancs](https://github.com/kiliancs)! - Tenant isolation via RLS

  `withEntityIsolation(effect)` now constrains SQL queries n the given Effect to
  the entity in the current `EntityContext`. This works via a RLS policy that
  must be set to the tables where this behavior is desired.

## 1.2.1

### Patch Changes

- [#73](https://github.com/OpenGov/bedrock/pull/73) [`3b849da`](https://github.com/OpenGov/bedrock/commit/3b849da81ff875095857516ae06db10a0aa9e4ea) Thanks [@kiliancs](https://github.com/kiliancs)! - (publish fix) force release

## 1.2.0

### Minor Changes

- [#66](https://github.com/OpenGov/bedrock/pull/66) [`c1bc79a`](https://github.com/OpenGov/bedrock/commit/c1bc79afdce2107060742f0cb2dcb76c2c9d7fda) Thanks [@akshaydesaiog](https://github.com/akshaydesaiog)! - Add opt-in CORS middleware with environment-based configuration

  New CORS middleware that is disabled by default and must be explicitly enabled per environment:

  - Opt-in via CORS_ENABLED flag (disabled by default)
  - No hardcoded defaults - all values required when enabled
  - Wildcard origin pattern matching for single-level subdomains (e.g., https://\*.opengov.com)
  - Precompiled patterns for performance (no regex recompilation per request)
  - Export as CorsMiddleware.Default and CorsMiddleware.fromConfig()

  Configuration via environment variables:

  - CORS_ENABLED: Enable CORS (default: false)
  - CORS_ALLOWED_ORIGINS: Comma-separated list with wildcard support
  - CORS_ALLOWED_METHODS: HTTP methods
  - CORS_ALLOWED_HEADERS: Request headers
  - CORS_CREDENTIALS: Enable credentials
  - CORS_MAX_AGE: Preflight cache duration in seconds

  Usage:

  ```typescript
  const ServerLive = ExampleApiV1Live.pipe(
    Layer.provide(CorsMiddleware.Default),
    HttpLayerRouter.serve,
    Layer.provide(HttpServerLayer)
  );
  ```

### Patch Changes

- [#69](https://github.com/OpenGov/bedrock/pull/69) [`93d9dc8`](https://github.com/OpenGov/bedrock/commit/93d9dc8ac08eea22a7e4b260705cc602fac4a7aa) Thanks [@Chaoran-Huang](https://github.com/Chaoran-Huang)! - Fix migration execution for complex SQL (RLS policies with subqueries) by bypassing the drizzle proxy and executing DDL directly via PgClient

- [#56](https://github.com/OpenGov/bedrock/pull/56) [`868a8ac`](https://github.com/OpenGov/bedrock/commit/868a8acb7d4f8519775f09e84296ab1cc056b777) Thanks [@nonbeing](https://github.com/nonbeing)! - Fix migration DDL race condition by executing SQL statements sequentially instead of in parallel

- [#71](https://github.com/OpenGov/bedrock/pull/71) [`6d433ed`](https://github.com/OpenGov/bedrock/commit/6d433ed93f2b4c68ce18405efebc959e3cd2589f) Thanks [@kiliancs](https://github.com/kiliancs)! - Fix findById decoding

## 1.1.0

### Minor Changes

- [#26](https://github.com/OpenGov/bedrock/pull/26) [`1cee1aa`](https://github.com/OpenGov/bedrock/commit/1cee1aaaf33be7342ba55800147e50ffc3ce0cc7) Thanks [@kiliancs](https://github.com/kiliancs)! - Add integration tests via testcontainers

  Projects are expected to own the wiring, and the template includes a basic one,
  but `@opengov/bedrock` also includes testing functionality in
  `@opengov/bedrock/testing`. A big part of the wiring is via
  `integrationTestRuntime`, which has the side-effect of setting up
  `[before/after]All` and `[before/after]Each` hooks with `bun:test`, but also
  return an Effect runtime that can be used in tests.

  Includes package scripts to run only integration tests and only unit tests, as
  long as the naming convention of `*.[integration/unit].ts` is followed.

## 1.0.0

### Major Changes

- [#31](https://github.com/OpenGov/bedrock/pull/31) [`e63240b`](https://github.com/OpenGov/bedrock/commit/e63240b5ca5c65ce0d49dc420f2f5ae37b77b983) Thanks [@jeremiahrhall](https://github.com/jeremiahrhall)! - Introduce front-end template and split bedrock library exports for front-end compatibility.

  Template API URLs now have an project/service prefix such as `/api/my-service/v1/`.

### Patch Changes

- [#52](https://github.com/OpenGov/bedrock/pull/52) [`e52e9aa`](https://github.com/OpenGov/bedrock/commit/e52e9aa534168584d0f3eb82188d754924840d12) Thanks [@akshaydesaiog](https://github.com/akshaydesaiog)! - Fix critical makeRepository bugs preventing proper Effect SQL Model usage

  - Fix insertVoid return type from S['Type'] to void
  - Fix hardcoded drizzleSchema.id to use configurable options.idColumn
  - Fix findById Option handling to prevent runtime crashes on missing records

  These fixes enable proper Effect SQL Model patterns and eliminate the need for manual workarounds and type assertions.

## 0.0.16

### Patch Changes

- [#39](https://github.com/OpenGov/bedrock/pull/39) [`b7a59e7`](https://github.com/OpenGov/bedrock/commit/b7a59e7491d1fa8b97207b6a923153dfa4944b04) Thanks [@kiliancs](https://github.com/kiliancs)! - Attempt to fix publishing

## 0.0.11

### Patch Changes

- [#36](https://github.com/OpenGov/bedrock/pull/36) [`c3377e3`](https://github.com/OpenGov/bedrock/commit/c3377e3c1612031cb3ab6b74d43fc8f9b4c74c4f) Thanks [@ekrapfl](https://github.com/ekrapfl)! - Bugfix: Use `bun publish` to create valid npm packages

## 0.0.10

### Patch Changes

- [#32](https://github.com/OpenGov/bedrock/pull/32) [`24cdf6e`](https://github.com/OpenGov/bedrock/commit/24cdf6e40f93dc0f94bf6f8f44dc1554041003aa) Thanks [@ekrapfl](https://github.com/ekrapfl)! - Authenticate to npm during the release process. Internal only change.

## 0.0.9

### Patch Changes

- [#27](https://github.com/OpenGov/bedrock/pull/27) [`8fc484e`](https://github.com/OpenGov/bedrock/commit/8fc484eec96bbdba40735105ceb2908d85a4778b) Thanks [@ekrapfl](https://github.com/ekrapfl)! - Added changesets to the repo and required via CI
