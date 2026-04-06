import { PermissionSchema } from '@opengov/bedrock';

// We use the PLATFORM domain as an example, because most engineers trying this
// example project will have these permissions.
// See https://github.com/OpenGov/ace-service/blob/main/policies/claims/platform-user.yaml
export const PLATFORM_CLAIM_DOMAIN = 'PLATFORM';
export const makePlatformPermission = (key: string) =>
  PermissionSchema.make(`${PLATFORM_CLAIM_DOMAIN}_${key}`);
