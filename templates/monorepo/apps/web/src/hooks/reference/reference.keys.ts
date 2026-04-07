import type { QueryKey } from '@tanstack/react-query';

import type { EntitySlug } from '@opengov/bedrock';

export const referenceKeys = {
  departments: (entitySlug: EntitySlug): QueryKey => ['departments', entitySlug] as const,
  accounts: (query?: string): QueryKey => ['accounts', query] as const,
};
