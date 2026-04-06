import { Effect, Ref } from 'effect';

const noToken = () => Promise.reject(new Error('Not authenticated'));

export class AppRuntime extends Effect.Service<AppRuntime>()('AppRuntime', {
  effect: Effect.gen(function* () {
    const bearerTokenRef = yield* Ref.make<() => Promise<string>>(noToken);
    return {
      bearerToken: {
        get: Ref.get(bearerTokenRef).pipe(Effect.flatMap((fn) => Effect.promise(fn))),
        set: (fn: () => Promise<string>) => Ref.set(bearerTokenRef, fn),
      },
    };
  }),
}) {}
