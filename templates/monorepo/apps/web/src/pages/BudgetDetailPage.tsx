import {
  Box,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import { Effect, Schema } from 'effect';
import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

import { EntitySlugSchema } from '@opengov/bedrock';
import { PageHeader } from '@opengov/components-page-header';
import { Result } from '@opengov/components-result';
import { BudgetIdSchema } from '@opengov/template-monorepo-domain';

import { ApiClient } from '../api/client';
import { useEffectQuery } from '../api/runtime';
import { budgetKeys } from '../hooks/budget/budget.keys';
import { useParamsSchemaSync } from '../hooks/useParamsSchema';
import { formatCurrency } from '../utils/format-currency';
import { statusChipColor } from '../utils/status-colors';
import { ApprovalsTab } from './ApprovalsTab';
import { LineItemsTab } from './LineItemsTab';
import { PositionsTab } from './PositionsTab';

const BudgetDetailParamsSchema = Schema.Struct({
  entitySlug: EntitySlugSchema,
  id: BudgetIdSchema,
});

// Mock data for budget overview charts -- prototype demo
const departmentBreakdown = [
  { department: 'Personnel', budgeted: 3200000, spent: 2400000 },
  { department: 'Benefits', budgeted: 1100000, spent: 820000 },
  { department: 'Operations', budgeted: 850000, spent: 610000 },
  { department: 'Capital', budgeted: 650000, spent: 280000 },
  { department: 'Contracts', budgeted: 420000, spent: 310000 },
  { department: 'Supplies', budgeted: 180000, spent: 130000 },
];

const statusTimeline = [
  { status: 'Created', date: 'Jan 15, 2026', completed: true },
  { status: 'Draft Completed', date: 'Feb 10, 2026', completed: true },
  { status: 'Submitted for Review', date: 'Feb 20, 2026', completed: true },
  { status: 'Under Review', date: 'Mar 1, 2026', completed: false },
  { status: 'Approved', date: '--', completed: false },
];

function formatMillions(value: number): string {
  return `$${(value / 1_000_000).toFixed(1)}M`;
}

function chartTooltipFormatter(value: number): string {
  return formatCurrency(value);
}

function OverviewTab() {
  const totalBudgeted = departmentBreakdown.reduce((s, d) => s + d.budgeted, 0);
  const totalSpent = departmentBreakdown.reduce((s, d) => s + d.spent, 0);
  const pctSpent = Math.round((totalSpent / totalBudgeted) * 100);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Key Metrics */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2 }}>
        <Card>
          <CardContent>
            <Typography variant="body2" color="text.secondary">
              Total Budgeted
            </Typography>
            <Typography variant="h5" sx={{ color: '#5B5FC7', fontWeight: 600, mt: 0.5 }}>
              {formatCurrency(totalBudgeted)}
            </Typography>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Typography variant="body2" color="text.secondary">
              Total Spent
            </Typography>
            <Typography variant="h5" sx={{ color: '#26A69A', fontWeight: 600, mt: 0.5 }}>
              {formatCurrency(totalSpent)}
            </Typography>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Typography variant="body2" color="text.secondary">
              Remaining
            </Typography>
            <Typography variant="h5" sx={{ color: '#FF7043', fontWeight: 600, mt: 0.5 }}>
              {formatCurrency(totalBudgeted - totalSpent)}
            </Typography>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Typography variant="body2" color="text.secondary">
              % Spent
            </Typography>
            <Typography variant="h5" sx={{ color: '#26A69A', fontWeight: 600, mt: 0.5 }}>
              {pctSpent}%
            </Typography>
            <LinearProgress
              variant="determinate"
              value={pctSpent}
              sx={{
                mt: 1,
                height: 8,
                borderRadius: 4,
                backgroundColor: '#e0e0e0',
                '& .MuiLinearProgress-bar': { backgroundColor: '#26A69A' },
              }}
            />
          </CardContent>
        </Card>
      </Box>

      {/* Department Breakdown Chart */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Spending by Category
          </Typography>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={departmentBreakdown}
              margin={{ top: 10, right: 20, left: 10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="department" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={formatMillions} tick={{ fontSize: 11 }} />
              <Tooltip formatter={chartTooltipFormatter} />
              <Legend verticalAlign="top" />
              <Bar dataKey="budgeted" name="Budgeted" fill="#5B5FC7" radius={[4, 4, 0, 0]} />
              <Bar dataKey="spent" name="Spent" fill="#26A69A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Status Timeline */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Status Timeline
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            {statusTimeline.map((step, idx) => (
              <Box key={step.status} sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    minWidth: 24,
                  }}
                >
                  <Box
                    sx={{
                      width: 16,
                      height: 16,
                      borderRadius: '50%',
                      backgroundColor: step.completed ? '#26A69A' : '#e0e0e0',
                      border: step.completed ? '2px solid #26A69A' : '2px solid #bdbdbd',
                    }}
                  />
                  {idx < statusTimeline.length - 1 && (
                    <Box
                      sx={{
                        width: 2,
                        height: 24,
                        backgroundColor: step.completed ? '#26A69A' : '#e0e0e0',
                        mt: 0.5,
                      }}
                    />
                  )}
                </Box>
                <Box>
                  <Typography
                    variant="body1"
                    sx={{ fontWeight: step.completed ? 600 : 400, color: step.completed ? 'text.primary' : 'text.secondary' }}
                  >
                    {step.status}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {step.date}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

export function BudgetDetailPage() {
  const { entitySlug, id } = useParamsSchemaSync(BudgetDetailParamsSchema);
  const [tabIndex, setTabIndex] = useState(0);

  const {
    data: budget,
    error,
    isLoading,
  } = useEffectQuery({
    queryKey: budgetKeys.detail(id),
    effect: Effect.gen(function* () {
      const client = yield* ApiClient;
      return yield* client.budget.findById({ path: { entitySlug, id } });
    }),
  });

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Card sx={{ py: 4, px: 2 }}>
          <Result status="error" title="Error" subTitle="Failed to load budget." />
        </Card>
      </Box>
    );
  }

  if (isLoading || !budget) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="text.secondary">Loading...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <PageHeader
        title={budget.name}
        actions={[
          <Chip
            key="status"
            label={budget.status}
            color={statusChipColor(budget.status)}
            size="medium"
          />,
        ]}
      />

      <Card sx={{ mt: 2, mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2 }}>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Fiscal Year
              </Typography>
              <Typography variant="body1">{budget.fiscalYear}</Typography>
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Type
              </Typography>
              <Typography variant="body1">{budget.budgetType}</Typography>
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Description
              </Typography>
              <Typography variant="body1">{budget.description ?? 'No description'}</Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Tabs value={tabIndex} onChange={(_, v) => setTabIndex(v)} sx={{ mb: 2 }}>
        <Tab label="Overview" />
        <Tab label="Line Items" />
        <Tab label="Positions" />
        <Tab label="Approvals" />
      </Tabs>

      {tabIndex === 0 && <OverviewTab />}
      {tabIndex === 1 && <LineItemsTab budgetId={id} entitySlug={entitySlug} />}
      {tabIndex === 2 && <PositionsTab budgetId={id} entitySlug={entitySlug} />}
      {tabIndex === 3 && <ApprovalsTab budgetId={id} entitySlug={entitySlug} />}
    </Box>
  );
}
