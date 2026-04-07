import type { QueryKey } from '@tanstack/react-query';

import type { EntitySlug } from '@opengov/bedrock';
import type { BudgetId } from '@opengov/template-monorepo-domain';

const MODEL_KEY = 'budget';

export const budgetKeys = {
  all: (): QueryKey => [MODEL_KEY] as const,
  list: (entitySlug: EntitySlug): QueryKey => [MODEL_KEY, 'list', entitySlug] as const,
  detail: (id: BudgetId | string | undefined): QueryKey => [MODEL_KEY, 'detail', id] as const,
  byFiscalYear: (entitySlug: EntitySlug, fy: number): QueryKey =>
    [MODEL_KEY, 'fy', entitySlug, fy] as const,
  create: [MODEL_KEY, 'create'] as const,
  update: [MODEL_KEY, 'update'] as const,
  delete: [MODEL_KEY, 'delete'] as const,
};
