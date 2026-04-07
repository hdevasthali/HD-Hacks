import type { BudgetStatus, LineItemStatus } from '@opengov/template-monorepo-domain';

type ChipColor = 'default' | 'warning' | 'info' | 'success' | 'error' | 'primary' | 'secondary';

const STATUS_COLOR_MAP: Record<string, ChipColor> = {
  Draft: 'default',
  Submitted: 'warning',
  UnderReview: 'info',
  Approved: 'success',
  Rejected: 'error',
};

export function statusChipColor(status: BudgetStatus | LineItemStatus | string): ChipColor {
  return STATUS_COLOR_MAP[status] ?? 'default';
}
