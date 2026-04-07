import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import { Effect } from 'effect';
import { useEffect, useState } from 'react';

import type { EntitySlug } from '@opengov/bedrock';
import {
  LineItemStatus,
  PriorityLevel,
  type BudgetId,
  type CoaAccountId,
  type CoaSegmentCodeId,
  type DepartmentId,
  type LineItemId,
  type LineItemStatus as LineItemStatusType,
  type PriorityLevel as PriorityLevelType,
} from '@opengov/template-monorepo-domain';

import { ApiClient } from '../api/client';
import { useEffectMutation, useEffectQuery } from '../api/runtime';
import { lineItemKeys } from '../hooks/line-item/line-item.keys';
import { referenceKeys } from '../hooks/reference/reference.keys';

interface LineItemDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  budgetId: BudgetId;
  entitySlug: EntitySlug;
  editingItemId: LineItemId | undefined;
}

export function LineItemDialog({
  open,
  onClose,
  onSuccess,
  budgetId,
  entitySlug,
  editingItemId,
}: LineItemDialogProps) {
  const isEditing = Boolean(editingItemId);

  const [departmentId, setDepartmentId] = useState('');
  const [accountSegmentFormatted, setAccountSegmentFormatted] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [justification, setJustification] = useState('');
  const [priority, setPriority] = useState<PriorityLevelType>(PriorityLevel.Medium);
  const [status, setStatus] = useState<LineItemStatusType>(LineItemStatus.Draft);

  const { data: departments } = useEffectQuery({
    queryKey: referenceKeys.departments(entitySlug),
    effect: Effect.gen(function* () {
      const client = yield* ApiClient;
      return yield* client.referenceData.listDepartments({ path: { entitySlug } });
    }),
  });

  const { data: existingItem } = useEffectQuery({
    queryKey: lineItemKeys.detail(editingItemId),
    effect: Effect.gen(function* () {
      if (!editingItemId) return undefined;
      const client = yield* ApiClient;
      return yield* client.lineItem.findById({ path: { entitySlug, id: editingItemId } });
    }),
    enabled: isEditing && open,
  });

  useEffect(() => {
    if (existingItem) {
      setDepartmentId(existingItem.departmentId);
      setAccountSegmentFormatted(existingItem.accountSegmentFormatted);
      setDescription(existingItem.description);
      setAmount(String(existingItem.amount));
      setJustification(existingItem.justification ?? '');
      setPriority((existingItem.priority as PriorityLevelType) ?? PriorityLevel.Medium);
      setStatus(existingItem.status);
    } else if (!isEditing) {
      setDepartmentId('');
      setAccountSegmentFormatted('');
      setDescription('');
      setAmount('');
      setJustification('');
      setPriority(PriorityLevel.Medium);
      setStatus(LineItemStatus.Draft);
    }
  }, [existingItem, isEditing, open]);

  const createMutation = useEffectMutation({
    mutationKey: lineItemKeys.create,
    fn: (input: {
      budgetId: BudgetId;
      departmentId: DepartmentId;
      fundSegmentCodeId: CoaSegmentCodeId;
      coaAccountId: CoaAccountId;
      accountSegmentFormatted: string;
      description: string;
      amount: number;
      priorYearActual: number | null;
      priorYearBudget: number | null;
      justification: string | null;
      priority: PriorityLevelType | null;
      status: LineItemStatusType;
    }) =>
      Effect.gen(function* () {
        const client = yield* ApiClient;
        return yield* client.lineItem.create({
          path: { entitySlug, budgetId },
          payload: input,
        });
      }),
  });

  const updateMutation = useEffectMutation({
    mutationKey: lineItemKeys.update,
    fn: (input: {
      id: LineItemId;
      budgetId: BudgetId;
      departmentId: DepartmentId;
      fundSegmentCodeId: CoaSegmentCodeId;
      coaAccountId: CoaAccountId;
      accountSegmentFormatted: string;
      description: string;
      amount: number;
      priorYearActual: number | null;
      priorYearBudget: number | null;
      justification: string | null;
      priority: PriorityLevelType | null;
      status: LineItemStatusType;
    }) =>
      Effect.gen(function* () {
        const client = yield* ApiClient;
        return yield* client.lineItem.update({
          path: { entitySlug, id: input.id },
          payload: input,
        });
      }),
  });

  // Placeholder UUIDs for required fields not yet exposed in the UI.
  // These will be replaced with real pickers in a later phase.
  const PLACEHOLDER_COA_ACCOUNT_ID = '00000000-0000-0000-0000-000000000000' as CoaAccountId;
  const PLACEHOLDER_FUND_SEGMENT_CODE_ID =
    '00000000-0000-0000-0000-000000000000' as CoaSegmentCodeId;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const commonFields = {
      budgetId,
      departmentId: departmentId as DepartmentId,
      fundSegmentCodeId:
        (existingItem?.fundSegmentCodeId as CoaSegmentCodeId) ?? PLACEHOLDER_FUND_SEGMENT_CODE_ID,
      coaAccountId:
        (existingItem?.coaAccountId as CoaAccountId) ?? PLACEHOLDER_COA_ACCOUNT_ID,
      accountSegmentFormatted,
      description,
      amount: Number(amount),
      priorYearActual: existingItem?.priorYearActual
        ? Number(existingItem.priorYearActual)
        : null,
      priorYearBudget: existingItem?.priorYearBudget
        ? Number(existingItem.priorYearBudget)
        : null,
      justification: justification || null,
      priority,
      status,
    };

    if (isEditing && editingItemId) {
      updateMutation.mutate({ id: editingItemId, ...commonFields }, { onSuccess });
    } else {
      createMutation.mutate(commonFields, { onSuccess });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{isEditing ? 'Edit Line Item' : 'Add Line Item'}</DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <TextField
              label="Department"
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              select
              fullWidth
              required
            >
              {(departments ?? []).map((dept) => (
                <MenuItem key={dept.id} value={dept.id}>
                  {dept.code} - {dept.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Account String"
              value={accountSegmentFormatted}
              onChange={(e) => setAccountSegmentFormatted(e.target.value)}
              fullWidth
              required
              placeholder="e.g. 100-4100-510"
            />
            <TextField
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              fullWidth
              required
            />
            <TextField
              label="Amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              fullWidth
              required
            />
            <TextField
              label="Justification"
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
              multiline
              rows={2}
              fullWidth
            />
            <TextField
              label="Priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as PriorityLevelType)}
              select
              fullWidth
            >
              {Object.values(PriorityLevel).map((p) => (
                <MenuItem key={p} value={p}>
                  {p}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as LineItemStatusType)}
              select
              fullWidth
            >
              {Object.values(LineItemStatus).map((s) => (
                <MenuItem key={s} value={s}>
                  {s}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={isPending}>
            {isPending ? 'Saving...' : isEditing ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
