import {
  Box,
  Button,
  Card,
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
import type { BudgetId, LineItemId } from '@opengov/template-monorepo-domain';

import { ApiClient } from '../api/client';
import { useEffectMutation, useEffectQuery } from '../api/runtime';
import { lineItemKeys } from '../hooks/line-item/line-item.keys';
import { formatCurrency } from '../utils/format-currency';
import { statusChipColor } from '../utils/status-colors';
import { LineItemDialog } from './LineItemDialog';

interface LineItemsTabProps {
  budgetId: BudgetId;
  entitySlug: EntitySlug;
}

export function LineItemsTab({ budgetId, entitySlug }: LineItemsTabProps) {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<LineItemId | undefined>(undefined);

  const {
    data: lineItems,
    error,
    isLoading,
  } = useEffectQuery({
    queryKey: lineItemKeys.byBudget(budgetId),
    effect: Effect.gen(function* () {
      const client = yield* ApiClient;
      return yield* client.lineItem.findByBudgetId({ path: { entitySlug, budgetId } });
    }),
  });

  const deleteMutation = useEffectMutation({
    mutationKey: lineItemKeys.delete,
    fn: (id: LineItemId) =>
      Effect.gen(function* () {
        const client = yield* ApiClient;
        return yield* client.lineItem.delete({ path: { entitySlug, id } });
      }),
  });

  const handleDelete = (id: LineItemId) => {
    deleteMutation.mutate(id, {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: lineItemKeys.byBudget(budgetId) });
      },
    });
  };

  const handleOpenCreate = () => {
    setEditingItemId(undefined);
    setDialogOpen(true);
  };

  const handleOpenEdit = (id: LineItemId) => {
    setEditingItemId(id);
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setEditingItemId(undefined);
  };

  const handleDialogSuccess = () => {
    handleDialogClose();
    void queryClient.invalidateQueries({ queryKey: lineItemKeys.byBudget(budgetId) });
  };

  if (error) {
    return (
      <Card sx={{ py: 4, px: 2 }}>
        <Result status="error" title="Error" subTitle="Failed to load line items." />
      </Card>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button variant="contained" startIcon={<Plus />} onClick={handleOpenCreate}>
          Add Line Item
        </Button>
      </Box>

      {isLoading ? (
        <Typography color="text.secondary">Loading...</Typography>
      ) : !lineItems?.length ? (
        <Card sx={{ py: 4, px: 2 }}>
          <Result
            status="info"
            title="No line items"
            subTitle="Add your first line item to this budget."
          />
        </Card>
      ) : (
        <TableContainer component={Card}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Account</TableCell>
                <TableCell>Description</TableCell>
                <TableCell align="right">Amount</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {lineItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.accountSegmentFormatted}</TableCell>
                  <TableCell>{item.description}</TableCell>
                  <TableCell align="right">{formatCurrency(Number(item.amount))}</TableCell>
                  <TableCell>
                    <Chip
                      label={item.status}
                      color={statusChipColor(item.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => handleOpenEdit(item.id)}>
                      <Pencil />
                    </IconButton>
                    <IconButton size="small" onClick={() => handleDelete(item.id)}>
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <LineItemDialog
        open={dialogOpen}
        onClose={handleDialogClose}
        onSuccess={handleDialogSuccess}
        budgetId={budgetId}
        entitySlug={entitySlug}
        editingItemId={editingItemId}
      />
    </Box>
  );
}
