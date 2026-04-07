import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { Effect } from 'effect';
import { useState } from 'react';

import type { EntitySlug } from '@opengov/bedrock';
import { Result } from '@opengov/components-result';
import { Delete, Pencil, Plus } from '@opengov/react-capital-assets';
import type { BudgetId, PositionId } from '@opengov/template-monorepo-domain';

import { ApiClient } from '../api/client';
import { useEffectMutation, useEffectQuery } from '../api/runtime';
import { positionKeys } from '../hooks/position/position.keys';
import { formatCurrency } from '../utils/format-currency';
import { PositionDialog } from './PositionDialog';

interface PositionsTabProps {
  budgetId: BudgetId;
  entitySlug: EntitySlug;
}

type ChipColor = 'default' | 'warning' | 'info' | 'success' | 'error' | 'primary' | 'secondary';

const POSITION_STATUS_COLOR: Record<string, ChipColor> = {
  Filled: 'success',
  Vacant: 'warning',
  Frozen: 'error',
  NewRequest: 'info',
};

export function PositionsTab({ budgetId, entitySlug }: PositionsTabProps) {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPositionId, setEditingPositionId] = useState<PositionId | undefined>(undefined);

  const {
    data: positions,
    error,
    isLoading,
  } = useEffectQuery({
    queryKey: positionKeys.byBudget(budgetId),
    effect: Effect.gen(function* () {
      const client = yield* ApiClient;
      return yield* client.position.findByBudgetId({ path: { entitySlug, budgetId } });
    }),
  });

  const deleteMutation = useEffectMutation({
    mutationKey: positionKeys.delete,
    fn: (id: PositionId) =>
      Effect.gen(function* () {
        const client = yield* ApiClient;
        return yield* client.position.delete({ path: { entitySlug, id } });
      }),
  });

  const handleDelete = (id: PositionId) => {
    deleteMutation.mutate(id, {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: positionKeys.byBudget(budgetId) });
      },
    });
  };

  const handleOpenCreate = () => {
    setEditingPositionId(undefined);
    setDialogOpen(true);
  };

  const handleOpenEdit = (id: PositionId) => {
    setEditingPositionId(id);
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setEditingPositionId(undefined);
  };

  const handleDialogSuccess = () => {
    handleDialogClose();
    void queryClient.invalidateQueries({ queryKey: positionKeys.byBudget(budgetId) });
  };

  // Summary calculations
  const totalPositions = positions?.length ?? 0;
  const totalFte = positions?.reduce((sum, p) => sum + Number(p.fte), 0) ?? 0;
  const totalPersonnelCost =
    positions?.reduce((sum, p) => sum + Number(p.salary) + Number(p.benefits), 0) ?? 0;
  const vacantCount = positions?.filter((p) => p.status === 'Vacant').length ?? 0;
  const vacancyRate = totalPositions > 0 ? ((vacantCount / totalPositions) * 100).toFixed(1) : '0';

  if (error) {
    return (
      <Card sx={{ py: 4, px: 2 }}>
        <Result status="error" title="Error" subTitle="Failed to load positions." />
      </Card>
    );
  }

  return (
    <Box>
      {/* Summary Cards */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2, mb: 3 }}>
        <Card>
          <CardContent>
            <Typography variant="body2" color="text.secondary">
              Total Positions
            </Typography>
            <Typography variant="h4" sx={{ color: '#1976d2', mt: 1 }}>
              {isLoading ? '...' : totalPositions}
            </Typography>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Typography variant="body2" color="text.secondary">
              Total FTE
            </Typography>
            <Typography variant="h4" sx={{ color: '#2e7d32', mt: 1 }}>
              {isLoading ? '...' : totalFte.toFixed(1)}
            </Typography>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Typography variant="body2" color="text.secondary">
              Total Personnel Cost
            </Typography>
            <Typography variant="h4" sx={{ color: '#ed6c02', mt: 1 }}>
              {isLoading ? '...' : formatCurrency(totalPersonnelCost)}
            </Typography>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Typography variant="body2" color="text.secondary">
              Vacancy Rate
            </Typography>
            <Typography variant="h4" sx={{ color: '#9c27b0', mt: 1 }}>
              {isLoading ? '...' : `${vacancyRate}%`}
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Actions Bar */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button variant="contained" startIcon={<Plus />} onClick={handleOpenCreate}>
          Add Position
        </Button>
      </Box>

      {/* Positions Table */}
      {isLoading ? (
        <Typography color="text.secondary">Loading...</Typography>
      ) : !positions?.length ? (
        <Card sx={{ py: 4, px: 2 }}>
          <Result
            status="info"
            title="No positions"
            subTitle="Add your first position to this budget."
          />
        </Card>
      ) : (
        <TableContainer component={Card}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Position Code</TableCell>
                <TableCell>Title</TableCell>
                <TableCell>Department</TableCell>
                <TableCell align="right">Salary</TableCell>
                <TableCell align="right">Benefits</TableCell>
                <TableCell align="right">Total Comp</TableCell>
                <TableCell align="right">FTE</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {positions.map((position) => (
                <TableRow key={position.id}>
                  <TableCell>{position.positionCode}</TableCell>
                  <TableCell>{position.positionTitle}</TableCell>
                  <TableCell>{position.departmentId}</TableCell>
                  <TableCell align="right">{formatCurrency(Number(position.salary))}</TableCell>
                  <TableCell align="right">{formatCurrency(Number(position.benefits))}</TableCell>
                  <TableCell align="right">
                    {formatCurrency(Number(position.salary) + Number(position.benefits))}
                  </TableCell>
                  <TableCell align="right">{Number(position.fte).toFixed(1)}</TableCell>
                  <TableCell>
                    <Chip
                      label={position.status}
                      color={POSITION_STATUS_COLOR[position.status] ?? 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => handleOpenEdit(position.id)}>
                      <Pencil />
                    </IconButton>
                    <IconButton size="small" onClick={() => handleDelete(position.id)}>
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <PositionDialog
        open={dialogOpen}
        onClose={handleDialogClose}
        onSuccess={handleDialogSuccess}
        budgetId={budgetId}
        entitySlug={entitySlug}
        editingPositionId={editingPositionId}
      />
    </Box>
  );
}
