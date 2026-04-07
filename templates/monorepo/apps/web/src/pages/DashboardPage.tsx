import {
  Box,
  Card,
  CardContent,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { Effect } from 'effect';
import { useNavigate } from 'react-router';

import { PageHeader } from '@opengov/components-page-header';
import { Result } from '@opengov/components-result';
import { BudgetStatus } from '@opengov/template-monorepo-domain';

import { ApiClient } from '../api/client';
import { useEffectQuery } from '../api/runtime';
import { budgetKeys } from '../hooks/budget/budget.keys';
import { useEntitySlug } from '../hooks/useEntitySlug';
import { statusChipColor } from '../utils/status-colors';

export function DashboardPage() {
  const entitySlug = useEntitySlug();
  const navigate = useNavigate();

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

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Card sx={{ py: 4, px: 2 }}>
          <Result
            status="error"
            title="Error"
            subTitle="Failed to load dashboard data. Is the API server running?"
          />
        </Card>
      </Box>
    );
  }

  const totalBudgets = budgets?.length ?? 0;
  const activeBudgets =
    budgets?.filter(
      (b) => b.status === BudgetStatus.Draft || b.status === BudgetStatus.Submitted,
    ).length ?? 0;
  const approvedBudgets =
    budgets?.filter((b) => b.status === BudgetStatus.Approved).length ?? 0;
  const recentBudgets = budgets?.slice(0, 5) ?? [];

  const summaryCards = [
    { label: 'Total Budgets', value: totalBudgets, color: '#1976d2' },
    { label: 'Active (Draft/Submitted)', value: activeBudgets, color: '#ed6c02' },
    { label: 'Approved', value: approvedBudgets, color: '#2e7d32' },
    { label: 'Total Line Items', value: '--', color: '#9c27b0' },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <PageHeader title="Dashboard" />

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2, mt: 2 }}>
        {summaryCards.map((card) => (
          <Card key={card.label}>
            <CardContent>
              <Typography variant="body2" color="text.secondary">
                {card.label}
              </Typography>
              <Typography variant="h4" sx={{ color: card.color, mt: 1 }}>
                {isLoading ? '...' : card.value}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Typography variant="h6" sx={{ mt: 4, mb: 2 }}>
        Recent Budgets
      </Typography>

      {isLoading ? (
        <Typography color="text.secondary">Loading...</Typography>
      ) : !recentBudgets.length ? (
        <Card sx={{ py: 4, px: 2 }}>
          <Result
            status="info"
            title="No budgets yet"
            subTitle="Create your first budget to get started."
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
              </TableRow>
            </TableHead>
            <TableBody>
              {recentBudgets.map((budget) => (
                <TableRow
                  key={budget.id}
                  hover
                  sx={{ cursor: 'pointer' }}
                  onClick={() => navigate(`budgets/${budget.id}`)}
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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
