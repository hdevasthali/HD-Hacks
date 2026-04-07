const MODEL_KEY = 'position';

export const positionKeys = {
  byBudget: (budgetId: string) => [MODEL_KEY, 'budget', budgetId] as const,
  detail: (id: string) => [MODEL_KEY, 'detail', id] as const,
  create: [MODEL_KEY, 'create'] as const,
  update: [MODEL_KEY, 'update'] as const,
  delete: [MODEL_KEY, 'delete'] as const,
};
