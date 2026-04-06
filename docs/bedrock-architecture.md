# The Bedrock Architecture

```mermaid
graph TD
  API[API Package] --> Services[Services Package]
  Services --> Repo[Repo Package]
  Services --> Domain[Domain Package]
  Repo --> Domain[Domain Package]
```

- **Domain**: "I define what the business resources and errors look like,
  regardless of how we store or show them."
- **Repository**: "I own the SQL/Drizzle complexity to give you the data you
  asked for."
- **Service**: "I own the sequence of events and the rules of the business."

## Decisions

> [!note]
> While a primary goal of this package is to enable consistency across projects,
> when possible, this repo is architected to enable choices to be made. It should
> be possible to use another engine than bun. It should be possible to use another
> test runner, etc. Choice is still important if we want to innovate. What is
> important is that choice should be clearly justified.
>
> In the early days of this repository, some decisions have to be made quickly,
> but are definitely open to reconsideration.
>
> This page lists some of these decisions, which need to be better documented.

### Bun

> [!note]
> This is pending Architecture Review Board approval.

[Bun](https://bun.com/) is a fast, low-config, JavaScript runtime based on
JavaScriptCore and built with zig. It runs TypeScript natively and sidesteps
many typical issues with other runtimes when dealing with different TypeScript
configurations and CommonJS vs ESM.

We expect:

- lower latency, CPU and memory usage in services using Bun vs Node.js
- faster, cheaper CI cycles

Bun has been gaining adoption and is used in production in high-profile
web-scale projects.

### Effect

[Effect](https://effect.website/) is a library and ecosystem to write
production-grade TypeScript. As a library, it enhances composability,
reusability, and testability of code, increases type safety (error tracking and
type-safe dependency injection), and provides primitives for structured
concurrency. As an ecosystem, it provides observability, logging, durable
workflows, a would-be TypeScript standard library, and more.

By itself, it enables many of the goals stated for a shared package.

When possible, we will lean into libraries in the Effect ecosystem.

See [ADR-67](https://opengovinc.atlassian.net/wiki/x/RAAMVQE).

### Drizzle

[Drizzle](https://orm.drizzle.team/) is a fast, type-safe ORM with a composable
and thin abstraction over SQL semantics.

### bun:test for testing

> [!note]
> May need iteration.

[`bun:test`](https://bun.com/docs/test) is

- faster
- supports workspaces from package.json (rather than a separate file)
- would match the chosen runtime for dev and prod
- no additional dependencies

But we can't use `@effect/vitest` with it (which means tests brought from the UB
or AI repos have to be adapted). Also, it doesn't offer `assert` except through
`node:assert` or
[`node:test`](https://bun.com/reference/node/test/default/TestContext/assert).
Perhaps other things are missing compared to `vitest` that we haven't identified
yet.

While [`vitest`](https://vitest.dev/) doesn't have any of the main advantages of
Bun mentioned above, it has its own advantages that may make us reconsider in
the short term:

- `@effect/vitest` (although we could probably write an equivalent for bun:test)
- greater compatibility in the ecosystem, e.g. I haven't tested playwright.
  However `bun:test` is gaining more adoption.

### Custom-conditions-based monorepo

We use
[custom conditions](https://github.com/colinhacks/live-typescript-monorepo/tree/main?tab=readme-ov-file#5-custom-conditions)
(simplified slightly with bun) to attain real-time type safety across the
workspace monorepos without the need of rebuilding.

Combined with bun for dev runs and other library and framework choices, this
means there is no need to rebuild at all during a normal dev workflow, which
greatly speeds up the feedback loop.

Note this doesn't preclude the addition of tools like turbo, which would enhance
the build workflow, still required outside of dev.

### Monorepo template

A [monorepo template](/templates/monorepo/) for a Todo application is provided.
This is used to both prove the correct behavior of the bedrock packages as well
as a blueprint and implementation guidance for new projects and projects that
seek to align with the new patterns.

Although a single package would be sufficient for an example, a full monorepo is
set up so that it scales to complex projects (e.g. with multiple domain areas
and large teams), while remaining consistent across projects.

#### Package organization

> [!note]
> Needs iteration.

There are 2 main directions we could take:

**Semantic colocation**: put everything related with a resource in the same
location: domain schemas and types, repo and sql queries, services, api
definition, api implementation...

There are variations of this, where some parts are extracted into separate packages.

See this [Http Server](https://github.com/Effect-TS/examples/tree/3e5878f41507679edc5bfb3648cfffdf88bf08ef/examples/http-server) for example.

**Strict package boundaries**: keep interfaces, definitions and implementation
of each area separated; inside them, colocate per resource.

This adds complexity, as engineers must jump across packages to understand
workflows, but eliminates the risk of breaking intentional architecture
boundaries such as an API interface not knowing about the repo layer at all, or
the domain layer not depending on the repo interfaces.

The example currently uses the strict package boundaries approach.

#### API package organization

> [!note]
> Needs iteration.

Currently, there is an `apps/api/` package (`live`, the app serving the API)
and a `packages/api-protocol/` package (the API spec). This ensures that a
frontend
[deriving a client](https://github.com/Effect-TS/effect/blob/main/packages/platform/README.md#deriving-a-client)
from the spec doesn't need to depend on the backend implementation.

Alternatives:

- **Single package**: Simpler and easier to edit implementation and spec
  together, but deriving a client would require a dependency on the whole
  package, including the backend implementation.
- **Keep both under `apps/api/`**: Could keep implementation/spec physically
  closer, but introduces nested package structure and blurs the app-vs-package
  distinction for protocol.
- **Flatten dirs**: rename `apps/api/` to `api.live/` and `packages/api-protocol/`
  to `api.protocol/`.

### No Enums

Enums are great, except when they aren't. They are hard to get right across
boundaries (encode/decode, pass to json/db). It is very easy to make TypeScript
unhappy. To avoid dealing with those, we will use POJOs typed `as const`. For
example:

```ts
const MyEnum = {
  Foo: 'Foo',
  Bar: 'Bar',
} as const;
```

In Schemas, we would define a field for this enum as
`Schema.Literal(...Object.values(MyEnum))`.

### SQL sandwich

Repos are the leaf nodes of the application. They deal with SQL (preferably via
Drizzle). As such, they depend on SQL but importantly, their exposed **methods
do not depend on SQL**, and they do not yield `SqlError`s.

This means the current implementation of a repo will depend on the SQL layers,
but all the app code (services) that deals with the repo methods will not. We
only provide these layers at the root of the app we provide the Sql layers:

```ts
Layer.launch(ServerLive).pipe(Effect.provide(SqlLive));
```

As a result:

- If we ever change from pg to something else, or from drizzle to something
  else, we only need to update the repos and the app root (to provide the
  layers).
- Repos may depend on something else entirely, e.g. a repo may use an
  external API, rather than the database, or both.
- We can test repos without depending on the database, by providing fake
  implementations of repos that simply don't use SQL.
- And this capability is inherited by everything that uses repos. For example,
  we can obtain a service that does not depend on the default SQL-dependant repo
  via `MyService.DefaultWithoutDependencies`.

The sandwich:

```
[SQL layer provision]
     [App logic]
[Repo layer using SQL]
```

### `makeRepository` for Drizzle

`effect/platform` includes a `Model.makeRepository` utility that creates an
object with `insert`, `update`, `delete` and `findById` methods out of a model,
using the Effect `SqlClient`. We (`bedrock` package) provide a similar
`makeRepository` using Drizzle. We use this opportunity to type-check that the
given model matches a Drizzle schema definition. Additional methods that we
think are common can be added here. Each repo can add its own ad-hoc methods as
well.

Alternatives:

- Just use `Model.makeRepository`: If we can wrap `Model.makeRepository` with a
  function that performs the type check that model and Drizzle schema match, then
  we don't need to reimplement all these methods with Drizzle.
- No such function; reimplement every time

### Composable Auth

> [!note] In progress

An authenticated user may be a Platform User (traditional OG user mapping to
government staff), or a Public User (mapping to a citizen), or perhaps something
else.

Additionally, permissions or policies differ per project.

For this reason, we should decouple the determination of an actor (and its type)
from the determination of whether a certain action is allowable.

We can start by focusing on the traditional OG user, but should eventually
handle scenarios where either type of user is allowed, or perhaps only one type
is allowed, but permissions are applied regardless, and authorship is registered
in the db (`createdBy`/`updatedBy`) just the same.

Permission checks happens via the `Authorization` service. You can use
`Authorization.requiring` to make an Effect fail if the given permission is not
granted to the current user:

```ts
doStuff.pipe(Authorization.requiring(TodoPermissions.Read));
```

### Config

Configuration is done via `Config` from `effect`.

Configuration declarations are colocated with the relevant code.

Functions that need config data should take it as an input. This enhances
testability and and portability.

[E.g.](https://effect.website/play#26f51e7454de):

```ts
const sleepConfig = Config.all({
  duration: Config.duration('DURATION').pipe(
    Config.withDefault('5 seconds'),
    Config.withDescription('Sleep duration in millis or Effect.DurationInput syntax'),
  ),
}).pipe(Config.nested('SLEEP'));

const sleep = (config: Config.Config.Success<typeof sleepConfig>) => Effect.sleep(config.duration);

const sleepDefault = sleepConfig.pipe(Effect.andThen(sleep));
```

This is specially useful with layers, where the `Default` layer will read the
config, but there are other layers that allow passing configuration directly.
[E.g.](https://effect.website/play#ded4d13fc386):

```ts
const slowSpeakConfig = Config.all({
  sleep: Config.duration('SLEEP').pipe(
    Config.withDefault('1 seconds'),
    Config.withDescription('Sleep duration in millis or Effect.DurationInput syntax'),
  ),
}).pipe(Config.nested('SLEEP'));

const make = (config: Config.Config.Success<typeof slowSpeakConfig>) => ({
  say: Effect.fn(function* (thingsToSay: string[]) {
    for (const thingToSay of thingsToSay) {
      yield* Effect.logInfo(thingToSay);
      yield* Effect.sleep(config.sleep);
    }
  }),
});

export class SleepService extends Context.Tag('SleepService')<
  SleepService,
  ReturnType<typeof make>
>() {
  static layerConfig = (config: Config.Config.Success<typeof slowSpeakConfig>) =>
    Layer.succeed(SleepService, make(config));
  static Default = Layer.effect(SleepService, slowSpeakConfig.pipe(Effect.andThen(make)));
}
```

This allows consumers to map their own configuration structure to the library
behavior, rather than having to adopt library config—which they can do if they
want.

### oxlint

For now we add oxlint instead of eslint because:

- it's fast
- it's compatible with eslint rules (including custom ones, though alpha)

However, this means we lose type-aware rules until we adopt tsgo and that
feature goes out of alpha.

Teams should feel free to use eslint instead.
