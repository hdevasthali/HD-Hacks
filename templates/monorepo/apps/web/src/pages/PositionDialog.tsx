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
  PositionStatus,
  type BudgetId,
  type DepartmentId,
  type PositionId,
  type PositionStatus as PositionStatusType,
} from '@opengov/template-monorepo-domain';

import { ApiClient } from '../api/client';
import { useEffectMutation, useEffectQuery } from '../api/runtime';
import { positionKeys } from '../hooks/position/position.keys';
import { referenceKeys } from '../hooks/reference/reference.keys';

interface PositionDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  budgetId: BudgetId;
  entitySlug: EntitySlug;
  editingPositionId: PositionId | undefined;
}

export function PositionDialog({
  open,
  onClose,
  onSuccess,
  budgetId,
  entitySlug,
  editingPositionId,
}: PositionDialogProps) {
  const isEditing = Boolean(editingPositionId);

  const [positionTitle, setPositionTitle] = useState('');
  const [positionCode, setPositionCode] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [salary, setSalary] = useState('');
  const [benefits, setBenefits] = useState('');
  const [fte, setFte] = useState('1.0');
  const [status, setStatus] = useState<PositionStatusType>(PositionStatus.Vacant);
  const [benefitsManuallyEdited, setBenefitsManuallyEdited] = useState(false);

  const { data: departments } = useEffectQuery({
    queryKey: referenceKeys.departments(entitySlug),
    effect: Effect.gen(function* () {
      const client = yield* ApiClient;
      return yield* client.referenceData.listDepartments({ path: { entitySlug } });
    }),
  });

  const { data: existingPosition } = useEffectQuery({
    queryKey: positionKeys.detail(editingPositionId ?? ''),
    effect: Effect.gen(function* () {
      if (!editingPositionId) return undefined;
      const client = yield* ApiClient;
      return yield* client.position.findById({ path: { entitySlug, id: editingPositionId } });
    }),
    enabled: isEditing && open,
  });

  useEffect(() => {
    if (existingPosition) {
      setPositionTitle(existingPosition.positionTitle);
      setPositionCode(existingPosition.positionCode);
      setDepartmentId(existingPosition.departmentId);
      setSalary(String(existingPosition.salary));
      setBenefits(String(existingPosition.benefits));
      setFte(String(existingPosition.fte));
      setStatus(existingPosition.status);
      setBenefitsManuallyEdited(true);
    } else if (!isEditing) {
      setPositionTitle('');
      setPositionCode('');
      setDepartmentId('');
      setSalary('');
      setBenefits('');
      setFte('1.0');
      setStatus(PositionStatus.Vacant);
      setBenefitsManuallyEdited(false);
    }
  }, [existingPosition, isEditing, open]);

  const handleSalaryChange = (value: string) => {
    setSalary(value);
    if (!benefitsManuallyEdited) {
      const salaryNum = parseFloat(value);
      if (!isNaN(salaryNum)) {
        setBenefits(String(Math.round(salaryNum * 0.35 * 100) / 100));
      }
    }
  };

  const handleBenefitsChange = (value: string) => {
    setBenefits(value);
    setBenefitsManuallyEdited(true);
  };

  const createMutation = useEffectMutation({
    mutationKey: positionKeys.create,
    fn: (input: {
      budgetId: BudgetId;
      departmentId: DepartmentId;
      positionTitle: string;
      positionCode: string;
      salary: number;
      benefits: number;
      fte: number;
      status: PositionStatusType;
    }) =>
      Effect.gen(function* () {
        const client = yield* ApiClient;
        return yield* client.position.create({
          path: { entitySlug, budgetId },
          payload: input,
        });
      }),
  });

  const updateMutation = useEffectMutation({
    mutationKey: positionKeys.update,
    fn: (input: {
      id: PositionId;
      budgetId: BudgetId;
      departmentId: DepartmentId;
      positionTitle: string;
      positionCode: string;
      salary: number;
      benefits: number;
      fte: number;
      status: PositionStatusType;
    }) =>
      Effect.gen(function* () {
        const client = yield* ApiClient;
        return yield* client.position.update({
          path: { entitySlug, id: input.id },
          payload: input,
        });
      }),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const commonFields = {
      budgetId,
      departmentId: departmentId as DepartmentId,
      positionTitle,
      positionCode,
      salary: Number(salary),
      benefits: Number(benefits),
      fte: Number(fte),
      status,
    };

    if (isEditing && editingPositionId) {
      updateMutation.mutate({ id: editingPositionId, ...commonFields }, { onSuccess });
    } else {
      createMutation.mutate(commonFields, { onSuccess });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{isEditing ? 'Edit Position' : 'Add Position'}</DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <TextField
              label="Position Title"
              value={positionTitle}
              onChange={(e) => setPositionTitle(e.target.value)}
              fullWidth
              required
            />
            <TextField
              label="Position Code"
              value={positionCode}
              onChange={(e) => setPositionCode(e.target.value)}
              fullWidth
              required
              placeholder="e.g. PD-001"
            />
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
              label="Salary"
              type="number"
              value={salary}
              onChange={(e) => handleSalaryChange(e.target.value)}
              fullWidth
              required
            />
            <TextField
              label="Benefits (auto: 35% of salary)"
              type="number"
              value={benefits}
              onChange={(e) => handleBenefitsChange(e.target.value)}
              fullWidth
              required
            />
            <TextField
              label="FTE"
              type="number"
              value={fte}
              onChange={(e) => setFte(e.target.value)}
              fullWidth
              required
              inputProps={{ step: '0.1', min: '0', max: '1' }}
            />
            <TextField
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as PositionStatusType)}
              select
              fullWidth
            >
              {Object.values(PositionStatus).map((s) => (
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
