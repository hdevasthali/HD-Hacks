import type { QueryKey } from '@tanstack/react-query';

import type { EntitySlug } from '@opengov/bedrock';
import type { TodoId } from '@opengov/template-monorepo-domain';

const MODEL_KEY = 'todo';

export const todoKeys = {
  all: (): QueryKey => [MODEL_KEY] as const,
  list: (entitySlug: EntitySlug): QueryKey => [MODEL_KEY, 'findMany', entitySlug] as const,
  detail: (id: TodoId | undefined): QueryKey => [MODEL_KEY, 'findById', id] as const,
  create: [MODEL_KEY, 'create'] as const,
  update: [MODEL_KEY, 'update'] as const,
  delete: [MODEL_KEY, 'delete'] as const,
};
