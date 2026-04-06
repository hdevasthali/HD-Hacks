# @opengov/bedrock-starter

## 1.3.1

### Patch Changes

- Updated dependencies [[`9e8e1ee`](https://github.com/OpenGov/bedrock/commit/9e8e1eeea206275d623e2943990ef86377c6f98f), [`a244643`](https://github.com/OpenGov/bedrock/commit/a2446436f430300d6f159ddf12a2d7a0b86a307c)]:
  - @opengov/bedrock@2.1.0

## 1.3.0

### Minor Changes

- [#92](https://github.com/OpenGov/bedrock/pull/92) [`9c1f06e`](https://github.com/OpenGov/bedrock/commit/9c1f06eec5610aa2ef2c70db2872a03918685936) Thanks [@kiliancs](https://github.com/kiliancs)! - monorepo/web now builds

- [#92](https://github.com/OpenGov/bedrock/pull/92) [`9c1f06e`](https://github.com/OpenGov/bedrock/commit/9c1f06eec5610aa2ef2c70db2872a03918685936) Thanks [@kiliancs](https://github.com/kiliancs)! - Add useParamsSchemaSync for type-safe react-router params parsing

  Give it a schema, and get back rumtime-validated type-safe params.

## 1.2.2

### Patch Changes

- Updated dependencies [[`d6553a1`](https://github.com/OpenGov/bedrock/commit/d6553a18f0d3f051635b2e2249d14d1e97e131de), [`983da86`](https://github.com/OpenGov/bedrock/commit/983da86d43749659dfd4511f0094bf4f23aa8e99)]:
  - @opengov/bedrock@2.0.0

## 1.2.1

### Patch Changes

- [#83](https://github.com/OpenGov/bedrock/pull/83) [`1a68269`](https://github.com/OpenGov/bedrock/commit/1a6826951c6642e85a7a5768ec547e434a50cd55) Thanks [@kiliancs](https://github.com/kiliancs)! - Recommend IDE setup

  Teams (and agents) are not taking advantage of the Effect LSP and its
  diagnostics and helpful messages, because they are using their IDE's TypeScript
  version that is not patched.

- [#80](https://github.com/OpenGov/bedrock/pull/80) [`2e4123d`](https://github.com/OpenGov/bedrock/commit/2e4123d935b10dd6de702a80e6d88cead25bc59c) Thanks [@kiliancs](https://github.com/kiliancs)! - Prevent error when CORS is disabled

- Updated dependencies [[`1f5e544`](https://github.com/OpenGov/bedrock/commit/1f5e54455df6c5f90e8aeee00d46aea2441909ec), [`2e4123d`](https://github.com/OpenGov/bedrock/commit/2e4123d935b10dd6de702a80e6d88cead25bc59c)]:
  - @opengov/bedrock@1.3.1

## 1.2.0

### Minor Changes

- [#68](https://github.com/OpenGov/bedrock/pull/68) [`41db9e4`](https://github.com/OpenGov/bedrock/commit/41db9e4c3a9bab5108046bf7d91dc49427b7e1aa) Thanks [@kiliancs](https://github.com/kiliancs)! - Tenant isolation via RLS

  `withEntityIsolation(effect)` now constrains SQL queries n the given Effect to
  the entity in the current `EntityContext`. This works via a RLS policy that
  must be set to the tables where this behavior is desired.

### Patch Changes

- Updated dependencies [[`41db9e4`](https://github.com/OpenGov/bedrock/commit/41db9e4c3a9bab5108046bf7d91dc49427b7e1aa)]:
  - @opengov/bedrock@1.3.0

## 1.1.2

### Patch Changes

- [#73](https://github.com/OpenGov/bedrock/pull/73) [`3b849da`](https://github.com/OpenGov/bedrock/commit/3b849da81ff875095857516ae06db10a0aa9e4ea) Thanks [@kiliancs](https://github.com/kiliancs)! - (publish fix) force release

- Updated dependencies [[`3b849da`](https://github.com/OpenGov/bedrock/commit/3b849da81ff875095857516ae06db10a0aa9e4ea)]:
  - @opengov/bedrock@1.2.1

## 1.1.1

### Patch Changes

- [#65](https://github.com/OpenGov/bedrock/pull/65) [`ea767bf`](https://github.com/OpenGov/bedrock/commit/ea767bff8d8632e0ae91e99b4cc57cf824012dc3) Thanks [@kiliancs](https://github.com/kiliancs)! - Move apps/api/protocol to packages/api-protocol, and apps/api/live to apps/api

- Updated dependencies [[`c1bc79a`](https://github.com/OpenGov/bedrock/commit/c1bc79afdce2107060742f0cb2dcb76c2c9d7fda), [`93d9dc8`](https://github.com/OpenGov/bedrock/commit/93d9dc8ac08eea22a7e4b260705cc602fac4a7aa), [`868a8ac`](https://github.com/OpenGov/bedrock/commit/868a8acb7d4f8519775f09e84296ab1cc056b777), [`6d433ed`](https://github.com/OpenGov/bedrock/commit/6d433ed93f2b4c68ce18405efebc959e3cd2589f)]:
  - @opengov/bedrock@1.2.0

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

### Patch Changes

- Updated dependencies [[`1cee1aa`](https://github.com/OpenGov/bedrock/commit/1cee1aaaf33be7342ba55800147e50ffc3ce0cc7)]:
  - @opengov/bedrock@1.1.0

## 1.0.0

### Major Changes

- [#31](https://github.com/OpenGov/bedrock/pull/31) [`e63240b`](https://github.com/OpenGov/bedrock/commit/e63240b5ca5c65ce0d49dc420f2f5ae37b77b983) Thanks [@jeremiahrhall](https://github.com/jeremiahrhall)! - Introduce front-end template and split bedrock library exports for front-end compatibility.

  Template API URLs now have an project/service prefix such as `/api/my-service/v1/`.

### Patch Changes

- Updated dependencies [[`e52e9aa`](https://github.com/OpenGov/bedrock/commit/e52e9aa534168584d0f3eb82188d754924840d12), [`e63240b`](https://github.com/OpenGov/bedrock/commit/e63240b5ca5c65ce0d49dc420f2f5ae37b77b983)]:
  - @opengov/bedrock@1.0.0

## 0.1.10

### Patch Changes

- [#45](https://github.com/OpenGov/bedrock/pull/45) [`9d2fe8e`](https://github.com/OpenGov/bedrock/commit/9d2fe8e64e6ef83518a88e2d607d81c298579eda) Thanks [@ekrapfl](https://github.com/ekrapfl)! - Bugfix: Correct the path to the base oxlint file from the bedrock package

## 0.1.9

### Patch Changes

- [#43](https://github.com/OpenGov/bedrock/pull/43) [`7797684`](https://github.com/OpenGov/bedrock/commit/7797684e06d84ac6c201882eabdcc9a65a574aee) Thanks [@ekrapfl](https://github.com/ekrapfl)! - Fix the starter package scaffolding and added slightly more logging.

## 0.1.8

### Patch Changes

- [#41](https://github.com/OpenGov/bedrock/pull/41) [`caee686`](https://github.com/OpenGov/bedrock/commit/caee686e4ec2db905522b1812434b21e956eff96) Thanks [@ekrapfl](https://github.com/ekrapfl)! - Bugfix: Starter package was referencing the git repo by an incorrect tag name.

## 0.1.7

### Patch Changes

- [#39](https://github.com/OpenGov/bedrock/pull/39) [`b7a59e7`](https://github.com/OpenGov/bedrock/commit/b7a59e7491d1fa8b97207b6a923153dfa4944b04) Thanks [@kiliancs](https://github.com/kiliancs)! - Attempt to fix publishing

- Updated dependencies [[`b7a59e7`](https://github.com/OpenGov/bedrock/commit/b7a59e7491d1fa8b97207b6a923153dfa4944b04)]:
  - @opengov/bedrock@0.0.16

## 0.1.3

### Patch Changes

- [#36](https://github.com/OpenGov/bedrock/pull/36) [`c3377e3`](https://github.com/OpenGov/bedrock/commit/c3377e3c1612031cb3ab6b74d43fc8f9b4c74c4f) Thanks [@ekrapfl](https://github.com/ekrapfl)! - Bugfix: Use `bun publish` to create valid npm packages

- Updated dependencies [[`c3377e3`](https://github.com/OpenGov/bedrock/commit/c3377e3c1612031cb3ab6b74d43fc8f9b4c74c4f)]:
  - @opengov/bedrock@0.0.11

## 0.1.2

### Patch Changes

- [#34](https://github.com/OpenGov/bedrock/pull/34) [`7f8fc97`](https://github.com/OpenGov/bedrock/commit/7f8fc975d78b0b42094031d2d9424e1d655d5b1c) Thanks [@ekrapfl](https://github.com/ekrapfl)! - Bugfix: A typo in some replacement text caused the starter package to be completely non-functional.

## 0.1.1

### Patch Changes

- [#32](https://github.com/OpenGov/bedrock/pull/32) [`24cdf6e`](https://github.com/OpenGov/bedrock/commit/24cdf6e40f93dc0f94bf6f8f44dc1554041003aa) Thanks [@ekrapfl](https://github.com/ekrapfl)! - Authenticate to npm during the release process. Internal only change.

- Updated dependencies [[`24cdf6e`](https://github.com/OpenGov/bedrock/commit/24cdf6e40f93dc0f94bf6f8f44dc1554041003aa)]:
  - @opengov/bedrock@0.0.10

## 0.1.0

### Minor Changes

- [#22](https://github.com/OpenGov/bedrock/pull/22) [`55b010b`](https://github.com/OpenGov/bedrock/commit/55b010b83d0bcbfbb5347b07230138842b315579) Thanks [@kiliancs](https://github.com/kiliancs)! - Add oxlint with custom config

### Patch Changes

- [#27](https://github.com/OpenGov/bedrock/pull/27) [`8fc484e`](https://github.com/OpenGov/bedrock/commit/8fc484eec96bbdba40735105ceb2908d85a4778b) Thanks [@ekrapfl](https://github.com/ekrapfl)! - Added changesets to the repo and required via CI

- Updated dependencies [[`8fc484e`](https://github.com/OpenGov/bedrock/commit/8fc484eec96bbdba40735105ceb2908d85a4778b)]:
  - @opengov/bedrock@0.0.9
