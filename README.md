# `@opengov/bedrock`

Monorepo for libraries and a starter for new projects based on the BED (Bun +
Effect + Drizzle) stack.

## Why a "bedrock" package

- Reduce fragmentation across backend services
- Improve correctness and safety by default, not by convention
- Lower cognitive load when moving between services
- Provide shared infrastructure modules (config, logging, observability, DB)
- Make backend behavior more predictable and reviewable
- Support long-term scalability of both the codebase and the engineering
  organization

See [RFC: Effect adoption strategy](https://opengovinc.atlassian.net/wiki/spaces/AR/pages/5726734184/RFC+Effect+adoption+strategy).

## Getting Started

You can create your own project based on our monorepo template using
[`@opengov/bedrock-starter`](./packages/starter/):

1. `bunx @opengov/bedrock-starter <your-project-name>`
2. `cd <your-project-name>`
3. Follow instructions in `README.md`

**For local development/testing:**

```bash
# First, build the packages
bun run build

# Then create a project using your local bedrock + starter
bun run starter:local <your-project-name>
```

## Overview

This project has packages supporting the
[Bedrock Architecture](#the-bedrock-architecture)
and templates built on the same architecture.

### Packages

- [`@opengov/bedrock`](./packages/bedrock/):
  Core library supporting the patterns for this project.
  Likely to be broken into more packages soon (e.g. `@opengov/bedrock-kafka`).
- [`@opengov/bedrock-starter`](./packages/starter/):
  Start your new project with `bunx @opengov/bedrock-starter <my-project-name>`.
  We might add more commands to this package to adopt new bedrock patterns or
  features.

### Templates

For now we only have a [monorepo](./templates/monorepo/) template. While making
changes to the packages, TypeScript should error if that somehow breaks the
templates.

## [Docs](./docs/)

- [The Bedrock Architecture](./docs/bedrock-architecture.md)
- [Working with Effect](./docs/effect.md)
- [Adoption Radar - who uses this project?](./docs/adoption-radar.md)
- [Changesets Workflow](./docs/changesets.md) - Version management and releases
- [Tenant isolation](./docs/tenant-isolation.md)

## Roadmap

- [x] Monorepo structure
- [x] Example: scaffolding
- [x] Example: working API
- [x] Example: Drizzle and db setup
- [ ] Solidify domain / repo / service pattern, applied to the example
- [x] Entity middleware, applied to the example
  - [x] Use real `EntityService` rather than a mock
- [x] Enforce tenant separation (needs approach decisions)
- [x] Platform Auth middleware
- [x] Auth: Permissions
- [ ] Example with model relations
- [ ] Example with transactions
- [x] Run tests on CI
- [x] Build (turbo)
- [x] Example: Docker image for the API app
- [x] Observability
  - [ ] ⬇️ otel logging
  - [x] docker compose
- [x] Formatting (oxc?)
- [x] Starter command for new projects
- [x] [Changesets](http://github.com/changesets/changesets)
- [x] Linting (eslint, oxc?)
- [x] Clear instructions to build off example
- [ ] Kafka readiness: producer, consumer
- [ ] Outbox + events
- [ ] (recurrent) Effect LLM rules (making Effect source code available to agents)
- [ ] (recurrent) Bedrock pattern LLM rules
- [x] Use peerDependencies where it makes sense (bedrock package)
- [ ] Add frontend to the example
- [ ] `db:generate` shouldn't require a build
- [ ] `db:reset` command
- [ ] instructions for migrations after switching branches
