# Generators (Effect.gen)

Use this guide when sequential logic would be clearer than pipelines.

## Mental model

- `Effect.gen` is async/await-style control flow for Effects.
- `yield*` extracts values from effects in order.
- The error channel short-circuits just like thrown errors in async/await.

## Patterns

- Use **Effect.fn** (not `Effect.gen`) for defining functions that return Effects — it provides better tracing and type inference.
- **Prefer generator syntax over pipe** for multi-step workflows and branching; reserve pipe for simple, single-combinator effects.
- Keep small effects for each step and compose with `yield*`.
- Use `Effect.catchAll` or `Effect.catchTag` at the boundary for recovery.

## Walkthrough: sequential flow with branching

Using `Effect.fn` for named, traceable generator functions:

```ts
import * as Effect from "effect/Effect"

const lookup = (id: string) =>
  id === "guest" ? Effect.succeed({ id }) : Effect.fail("not found")

const program = Effect.fn("program")(function*() {
  const user = yield* lookup("guest")

  if (user.id === "guest") {
    return "welcome"
  }

  return "hello"
}).pipe(Effect.catchAll(() => Effect.succeed("fallback")))
```

> **Note:** `Effect.fn` wraps a generator in a named function with automatic tracing. Prefer it over bare `Effect.gen` when defining reusable functions.

## Pitfalls

- Nesting generators unnecessarily instead of extracting helpers.
- Throwing exceptions in generators instead of failing effects.
- Using `Effect.gen` when a simple pipeline is clearer.
