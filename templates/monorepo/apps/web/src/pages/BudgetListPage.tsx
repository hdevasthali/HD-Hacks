import {
  Box,
  Button,
  Card,
  Chip,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { Effect } from 'effect';
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { PageHeader } from '@opengov/components-page-header';
import { Result } from '@opengov/components-result';
import { Eye, Pencil, Plus } from '@opengov/react-capital-assets';
import { BudgetStatus, type BudgetId } from '@opengov/template-monorepo-domain';

import { ApiClient } from '../api/client';
import { useEffectQuery } from '../api/runtime';
import { budgetKeys } from '../hooks/budget/budget.keys';
import { useEntitySlug } from '../hooks/useEntitySlug';
import { statusChipColor } from '../utils/status-colors';

const STATUS_FILTERS = ['All', ...Object.values(BudgetStatus)] as const;

export function BudgetListPage() {
  const entitySlug = useEntitySlug();
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const {
    data: budgets,
    error,
    isLoading,
  } = useEffectQuery({
    queryKey: budgetKeys.list(entitySlug),
    effect: Effect.gen(function* () {
      const client = yield* ApiClient;
      return yield* client.budget.findMany({ path: { entitySlug } });
    }),
  });

  const filteredBudgets =
    statusFilter === 'All' ? budgets : budgets?.filter((b) => b.status === statusFilter);

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Card sx={{ py: 4, px: 2 }}>
          <Result
            status="error"
            title="Error"
            subTitle="Failed to load budgets. Is the API server running?"
          />
        </Card>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <PageHeader
        title="Budgets"
        actions={[
          <Button
            key="new"
            variant="contained"
            startIcon={<Plus />}
            onClick={() => navigate('new')}
          >
            New Budget
          </Button>,
        ]}
      />

      <Stack direction="row" spacing={1} sx={{ mt: 2, mb: 2 }}>
        {STATUS_FILTERS.map((status) => (
          <Chip
            key={status}
            label={status}
            variant={statusFilter === status ? 'filled' : 'outlined'}
            color={statusFilter === status ? 'primary' : 'default'}
            onClick={() => setStatusFilter(status)}
          />
        ))}
      </Stack>

      {isLoading ? (
        <Typography color="text.secondary">Loading...</Typography>
      ) : !filteredBudgets?.length ? (
        <Card sx={{ py: 4, px: 2 }}>
          <Result
            status="info"
            title="No budgets found"
            subTitle={
              statusFilter === 'All'
                ? 'Create your first budget to get started.'
                : `No budgets with status "${statusFilter}".`
            }
          />
        </Card>
      ) : (
        <TableContainer component={Card}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Fiscal Year</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredBudgets.map((budget) => (
                <TableRow
                  key={budget.id}
                  hover
                  sx={{ cursor: 'pointer' }}
                  onClick={() => navigate(`${budget.id}`)}
                >
                  <TableCell>{budget.name}</TableCell>
                  <TableCell>{budget.fiscalYear}</TableCell>
                  <TableCell>{budget.budgetType}</TableCell>
                  <TableCell>
                    <Chip
                      label={budget.status}
                      color={statusChipColor(budget.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`${budget.id}`);
                      }}
                    >
                      <Eye />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`${budget.id}`);
                      }}
                    >
                      <Pencil />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
