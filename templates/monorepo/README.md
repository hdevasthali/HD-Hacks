# Bedrock Monorepo Template

This is a standalone monorepo template for building applications using the BED
(Bun + Effect + Drizzle) stack with `@opengov/bedrock`.

## Overview

This template provides a complete monorepo structure with:

- **Domain Package**: Business domain schemas and types
- **Repository Package**: Database access layer using Drizzle
- **Services Package**: Business logic layer
- **API Protocol Package**: API specification/contract
- **API Live Package**: API implementation and server

This template will grow in the future to include functionality such as workers,
Kafka consumers/producers + outbox, and frontend.

## Getting Started

### 1. Install Dependencies

```bash
bun install
```

### 2. Setup your IDE

#### VSCode & derivatives (Cursor)

Install recommended extensions.

##### Use the project's TypeScript version

This will ensure consistency between your IDE experience and the build, as well as enable the [Effect LSP](https://effect.website/docs/getting-started/devtools/#features), which provides diagnostics and quick fixes, useful information about your Effects, a layer graph, etc.

Your IDE should ask you whether you want to use the workspace's TypeScript version. If you didn't, you can do it manually by following these steps:

1. Open a `.ts` file in the project. Any file will do.
2. Run command "Run command "TypeScript: Select TypeScript version" (via `Cmd` + `Shift` + `p`)
3. Select "Use workspace version"

### 3. Setup Environment

```bash
cp .env.example .env
# Edit .env with your configuration values
```

### 4. Setup Database

```bash
# Start database and observability services
# This creates a database with a user based on your .env
# Note: `-d` makes this run in the background. Use docker to see logs/status.
bun run docker:dev -d

# Run migrations
bun run db:migrate
```

### 5. Run the Application

```bash
bun run dev
```

The API will be available at http://localhost:3003/api/template-monorepo/v1/. API documentation is
available at http://localhost:3003/api/template-monorepo/v1/docs.

You may now give the API a try:

- Create a Todo item:

```sh
curl -X 'POST' \
  'http://localhost:3003/api/template-monorepo/v1/41e88ec4-a27c-445e-8c49-e7355f3c8851/todo' \
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' \
  -H 'Token: <PLATFORM_API_KEY>' \
  -d '{
    "description": "Complete the project documentation",
    "status": "Pending"
  }'
```

- List all Todo items

```sh
curl -X 'GET' \
  'http://localhost:3003/api/template-monorepo/v1/41e88ec4-a27c-445e-8c49-e7355f3c8851/todo' \
  -H 'accept: application/json' \
  -H 'Token: <PLATFORM_API_KEY>'
```

## Customization

After copying the template:

1. It's a good idea to `git init`
2. Update package names in all `package.json` files (if desired)
3. Update the domain models in `packages/domain/src/`
4. Customize the API endpoints in `packages/api-protocol/src/` and `apps/api/src/`
5. Adjust database schema in `packages/repo/src/schema.ts`
6. Run `bun run db:generate` to generate migrations. Note: if you have run this prior to customizing your database schema, delete migration the example files in `packages/repo/drizzle` (all files and folders except for `drizzle.config.ts`)
7. Update this README with your project-specific information

## Scripts

- `bun run build` - Build all packages
- `bun run typecheck` - Type check all packages
- `bun run dev` - Run the API server in development mode
- `bun run setup` - Complete setup (env + db setup + migrations)
- `bun run db:setup` - Setup the database
- `bun run db:migrate` - Run database migrations
- `bun run db:generate` - Generate new migration files. Note: this currently requires building (`bun run build`)
- `bun run docker:dev` - Start Docker services (PostgreSQL + Grafana)
- `bun run format:check` - Check code formatting
- `bun run format:fix` - Fix code formatting
- `bun run test` - Run all tests
- `bun run test:unit` - Run unit tests
- `bun run integration:unit` - Run integration tests

## Multi-Task Support

The `setup-unique.sh` script supports working on multiple tasks in parallel by:

1. Setting `DB_DATABASE` to match your current Git branch name
2. Finding an available port starting from 3003
3. Setting `OTEL_SERVICE_NAME` with a unique identifier

Run `bun run setup:env` to configure your environment for parallel development.

## Observability

The `bun run docker:dev` script starts Grafana. When you run your project with
`bun run dev` and use it, traces and metrics are sent to Grafana automatically,
and you should be able to see them at http://localhost:3000/.

See the Effect Docs for
[Tracing](https://effect.website/docs/observability/tracing/) and
[Metrics](https://effect.website/docs/observability/metrics/) for more details.

## Testing

### Run all tests

```sh
bun run test
```

### Unit tests

- Naming convention: `*.unit.test.ts`
- Run `bun run test:unit`

### Integration tests

- Naming convention: `*.integration.test.ts`
- Run `bun run test:integration`

#### Usage

- Obtain an Effect runtime via `integrationTestRuntime()` from
  `@opengov/template-monorepo-repo/integration`.
- Use it to run Effects that the depend on the database (e.g. services, repos,
  or direct sql).

Examples:

```ts
const runtime = integrationTestRuntime();

it('can use a repo', () =>
  Effect.gen(function* () {
    const repo = yield* TodoRepo;

    yield* repo.insert(
      TodoModel.insert.make({
        entityId,
        description: 'Test todo',
        status: TodoStatus.Pending,
        createdBy: actorId,
        updatedBy: actorId,
      }),
    );
  }).pipe(Effect.provide(TodoRepo.Default), runtime.runPromise));

it('can use drizzle', () =>
  Effect.gen(function* () {
    const repo = yield* Drizzle;

    yield* drizzle.insert(drizzleSchema).values(insert).returning();
  }).pipe(runtime.runPromise));
```

#### Details

Integration tests run via a global Postgres container initialized lazily (when
the first first file is found in a test suite, via the
`@opengov/template-monorepo-repo/integration` import) and shut down when the
suite ends (via a global cleanup configured via [`bunfig.toml`](./bunfig.toml)).

To set up seeding, you should add it to the `beforeEach` hook in
`packages/repo/testing/integration-test-bun.ts`.

If you don't want to use `bun test`, you should be able to write a an equivalent
to `packages/repo/testing/integration-test-bun.ts` e.g.
`integration-test-vitest.ts`.

## Architecture

```
API Package → Services Package → Repo Package
                ↓
            Domain Package
```

- **Domain**: Defines business resources and errors, independent of storage or
  presentation
- **Repository**: Handles SQL/Drizzle complexity to provide data access
- **Service**: Orchestrates business logic and rules
- **API Protocol**: Defines the API contract/specification
- **API Live**: Implements the API server

See also the docs about the [Bedrock Architecture](https://github.com/OpenGov/bedrock/blob/main/docs/bedrock-architecture.md).

## FAQs

### So many packages! Can I simplify?

This monorepo structure is flexible and scales well to complex projects. It also
enforces separation of concerns, preventing the creation of scenarios that are
hard to undo, with e.g. the domain depending on the repo (which both humans and
LLMs might choose to do as a quick solution, incorrect as it is).

This structure also works for simple services, and your developer experience
shouldn't suffer much, given that normally TypeScript and your IDE should see
changes across packages. You can even run your project locally without building
the packages with `bun run dev`.

That said, you are welcome to simplify if that fits your needs better. For a
simple service you could, for example, have a single root package, and then
simply folders like:

- `api`
- `repo`
- `domain`
- `services`

However, when you make this choice, be aware that now you will be responsible
for enforcing separation of concerns.

### Do I need to use bun? Can I use node?

This template relies on `bun` by default and encourages it because we have found
it to greatly improve the developer experience, and it is fast and used in
notorious production projects successfully.

However, `@opengov/bedrock` and related packages don't depend on bun. We use
`@effect/platform` as runtime-agnostic abstraction. If you wish to use node you
should be able to modify a handful of entrypoints that use
`@effect/platform-bun`, to use `@effect/platform-node`, and little more.

### A feature I need is missing. What do I do?

That is not unexpected. This is only a template that aims to be representative
of common needs, but might not include _all_ the needs; and it's in its early
stages!

Come talk to us at the
[#topic-effect](https://opengov.slack.com/archives/C09GP96GZH7) Slack channel.
Perhaps what you need is in our radar, perhaps not. Perhaps there are
alternatives. Perhaps other teams have the same need.

We are still working on governance, contribution guidelines, work tracking, etc.
In the meantime, hearing from you directly is appreciated.

### It doesn't work!

I understand the question is implied. You might be right. This project is in its
early stages. We expect it to save teams a lot of work, but, as we get it up to
speed, some things might not function properly.

But recognizing the problem is the first step! Come talk to fellow engineers at
the [#topic-effect](https://opengov.slack.com/archives/C09GP96GZH7) Slack
channel. Perhaps one of us has a solution, a workaround, or one can be
contributed.

We are still working on governance, contribution guidelines, work tracking, etc.
In the meantime, hearing from you directly is appreciated.
