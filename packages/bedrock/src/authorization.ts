import { Context, Effect } from 'effect';

import type { InfrastructureError } from './core/errors';
import type { EntityContext } from './entity';
import type { Permission } from './platform/platform-access-control';
import type { PlatformPrincipalContext } from './platform/platform-auth/platform-auth';
import type { AuthError } from './platform/platform-auth/platform-auth-middleware';

export class Authorization extends Context.Tag('AuthorizationContext')<
  Authorization,
  {
    /**
     * @returns whether the authenticated user has the given permission.
     *
     * Permissions are defined with `PermissionSchema.make`.
     *
     * @example
     * ```ts
     * const auth = yield* Authorization;
     * yield* auth.can(PermissionSchema.make('UB_USER_CREATE'));
     * ```
     */
    can: (
      permission: Permission,
    ) => Effect.Effect<boolean, InfrastructureError, EntityContext | PlatformPrincipalContext>;
    /**
     * Succeeds if the authenticated user has the given permission, fails with
     * `AuthError` otherwise.
     *
     * Permissions are defined with `PermissionSchema.make`.
     *
     * @example
     * ```ts
     * const auth = yield* Authorization;
     * yield* auth.require(PermissionSchema.make('UB_USER_CREATE'));
     * ```
     */
    require: (
      permission: Permission,
    ) => Effect.Effect<
      void,
      AuthError | InfrastructureError,
      EntityContext | PlatformPrincipalContext
    >;
  }
>() {
  static readonly requiring =
    (permission: Permission) =>
    <A, E, R>(effect: Effect.Effect<A, E, R>) =>
      Effect.flatMap(
        Effect.flatMap(Authorization, (authorization) => authorization.require(permission)),
        () => effect,
      );
}
