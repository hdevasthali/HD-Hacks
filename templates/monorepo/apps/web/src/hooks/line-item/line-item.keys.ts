import type { QueryKey } from '@tanstack/react-query';

import type { BudgetId, LineItemId } from '@opengov/template-monorepo-domain';

const MODEL_KEY = 'line-item';

export const lineItemKeys = {
  all: (): QueryKey => [MODEL_KEY] as const,
  byBudget: (budgetId: BudgetId | string): QueryKey => [MODEL_KEY, 'budget', budgetId] as const,
  detail: (id: LineItemId | string | undefined): QueryKey => [MODEL_KEY, 'detail', id] as const,
  create: [MODEL_KEY, 'create'] as const,
  update: [MODEL_KEY, 'update'] as const,
  delete: [MODEL_KEY, 'delete'] as const,
};
