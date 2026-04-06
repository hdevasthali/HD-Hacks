import {
  useMutation,
  useQuery,
  type UseQueryResult,
  type UseMutationResult,
} from '@tanstack/react-query';
import type { ManagedRuntime as MR, Effect } from 'effect';
import type * as React from 'react';
import { useContext } from 'react';

/**
 * Creates a RuntimeProvider component that puts the given static runtime
 * into React context. The runtime is not created or disposed by the provider.
 */
export function createRuntimeProvider<R, ER>(
  context: React.Context<MR.ManagedRuntime<R, ER> | null>,
) {
  return function RuntimeProvider({
    runtime,
    children,
  }: {
    readonly runtime: MR.ManagedRuntime<R, ER>;
    readonly children: React.ReactNode;
  }) {
    return <context.Provider value={runtime}>{children}</context.Provider>;
  };
}

/**
 * Creates typed `useEffectQuery` and `useEffectMutation` hooks bound to the
 * given ManagedRuntime React context.
 *
 * The `R` type parameter constrains which Effects can be run — if an effect
 * requires a service not in the runtime's layer, TypeScript catches it at the
 * call site.
 *
 * @example
 * ```tsx
 * const ApiRuntime = createContext<ManagedRuntime<ApiLayer, never>>(null!);
 * const { useEffectQuery, useEffectMutation } = makeEffectQuery(ApiRuntime);
 *
 * // In a component:
 * const { data } = useEffectQuery({
 *   queryKey: ['todo', 'findMany'],
 *   effect: Effect.gen(function* () {
 *     const client = yield* ApiClient;
 *     return yield* client.todo.findMany({ path: { entitySlug } });
 *   }),
 * });
 * ```
 */
export function makeEffectQuery<R, ER>(context: React.Context<MR.ManagedRuntime<R, ER> | null>) {
  function useRuntime(): MR.ManagedRuntime<R, ER> {
    const runtime = useContext(context);
    if (runtime === null) {
      throw new Error('useEffectQuery/useEffectMutation must be used within a RuntimeProvider');
    }
    return runtime;
  }

  function useEffectQuery<A, E>(opts: {
    readonly queryKey: readonly unknown[];
    readonly effect: Effect.Effect<A, E, R>;
    readonly enabled?: boolean;
  }): UseQueryResult<A, E> {
    const runtime = useRuntime();
    return useQuery({
      queryKey: opts.queryKey,
      queryFn: ({ signal }) => runtime.runPromise(opts.effect, { signal }),
      ...(opts.enabled !== undefined ? { enabled: opts.enabled } : {}),
    });
  }

  function useEffectMutation<A, E, V>(opts: {
    readonly mutationKey?: readonly unknown[];
    readonly fn: (variables: V) => Effect.Effect<A, E, R>;
  }): UseMutationResult<A, E, V> {
    const runtime = useRuntime();
    return useMutation({
      mutationKey: opts.mutationKey ?? [],
      mutationFn: (variables: V) => runtime.runPromise(opts.fn(variables)),
    });
  }

  return { useEffectQuery, useEffectMutation } as const;
}
