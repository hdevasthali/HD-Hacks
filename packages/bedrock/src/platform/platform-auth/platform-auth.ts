import { Context } from 'effect';

import type { PlatformUserPrincipalSchema } from './platform-user-principal';

type PlatformPrincipal = typeof PlatformUserPrincipalSchema.Type;

export class PlatformPrincipalContext extends Context.Tag('PlatformPrincipalContext')<
  PlatformPrincipalContext,
  typeof PlatformUserPrincipalSchema.Type
>() {
  static readonly asCreator = (principal: PlatformPrincipal) => principal.asCreator();
  static readonly asUpdater = (principal: PlatformPrincipal) => principal.asUpdater();
}
