const MODEL_KEY = 'approval';

export const approvalKeys = {
  byBudget: (budgetId: string) => [MODEL_KEY, 'budget', budgetId] as const,
  pending: () => [MODEL_KEY, 'pending'] as const,
  approve: [MODEL_KEY, 'approve'] as const,
  reject: [MODEL_KEY, 'reject'] as const,
};
