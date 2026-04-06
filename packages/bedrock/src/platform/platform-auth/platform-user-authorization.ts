import { Array, Config, Context, Effect, Layer } from 'effect';

import { Authorization } from '../../authorization';
import { UnauthorizedError } from '../../core/errors';
import { EntityContext } from '../../entity';
import { PlatformAccessControl, type Permission } from '../platform-access-control';
import { PlatformPrincipalContext } from './platform-auth';
import { AuthError } from './platform-auth-middleware';

const PlatformUserAuthConfig = Config.all({
  domain: Config.string('DOMAIN').pipe(Config.withDescription('The domain to check access for')),
}).pipe(Config.nested('AUTH'));

const makePlatformUserAuth = Effect.fn(function* (
  config: Config.Config.Success<typeof PlatformUserAuthConfig>,
) {
  const platformAccessControl = yield* PlatformAccessControl;

  const can = Effect.fn('Auth.can')(function* (permission: Permission) {
    const entity = yield* EntityContext;
    const principal = yield* PlatformPrincipalContext;
    const details = {
      userId: principal.id,
      entityId: entity.id,
      domain: config.domain,
    };
    yield* Effect.annotateCurrentSpan({ permission, ...details });
    const { claims } = yield* platformAccessControl.getUserEntityClaims(details);
    return Array.contains(
      Array.map(claims, (claim) => claim.key),
      permission,
    );
  });

  return {
    can,
    require: Effect.fn('Auth.require')(function* (permission: Permission) {
      if (!(yield* can(permission))) {
        throw new AuthError({ cause: new UnauthorizedError({ message: 'Unauthorized' }) });
      }
    }),
  } satisfies Context.Tag.Service<Authorization>;
});

const layer = () =>
  Layer.effect(Authorization, Effect.flatMap(PlatformUserAuthConfig, makePlatformUserAuth));

export const PlatformUserAuthorization = {
  layerConfig: (config: Config.Config.Success<typeof PlatformUserAuthConfig>) =>
    Layer.effect(Authorization, makePlatformUserAuth(config)),
  layer,
  Default: layer().pipe(Layer.provide(PlatformAccessControl.Default)),
};
