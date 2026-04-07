import {
  Box,
  Card,
  CardContent,
  Chip,
  LinearProgress,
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
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from 'recharts';

import { PageHeader } from '@opengov/components-page-header';
import { Result } from '@opengov/components-result';
import { BudgetStatus } from '@opengov/template-monorepo-domain';

import { ApiClient } from '../api/client';
import { useEffectQuery } from '../api/runtime';
import { budgetKeys } from '../hooks/budget/budget.keys';
import { useEntitySlug } from '../hooks/useEntitySlug';
import { formatCurrency } from '../utils/format-currency';
import { statusChipColor } from '../utils/status-colors';

// ---------------------------------------------------------------------------
// Mock data for charts -- hardcoded for prototype demo
// ---------------------------------------------------------------------------

const departmentBudgetVsActual = [
  { department: 'Police', budget: 6180000, actual: 4750000 },
  { department: 'Fire', budget: 5640000, actual: 4100000 },
  { department: 'Public Works', budget: 2555000, actual: 1800000 },
  { department: 'Parks & Rec', budget: 1445000, actual: 950000 },
  { department: 'Finance', budget: 1535000, actual: 1050000 },
  { department: 'IT', budget: 2390000, actual: 1650000 },
  { department: 'HR', budget: 940000, actual: 630000 },
  { department: 'City Manager', budget: 750000, actual: 520000 },
];

const monthlyTrend = [
  { month: 'Jul', budget: 1786250, actual: 1650000 },
  { month: 'Aug', budget: 1786250, actual: 1720000 },
  { month: 'Sep', budget: 1786250, actual: 1810000 },
  { month: 'Oct', budget: 1786250, actual: 1680000 },
  { month: 'Nov', budget: 1786250, actual: 1750000 },
  { month: 'Dec', budget: 1786250, actual: 1900000 },
  { month: 'Jan', budget: 1786250, actual: 1820000 },
  { month: 'Feb', budget: 1786250, actual: 1690000 },
  { month: 'Mar', budget: 1786250, actual: 1780000 },
];

const fundAllocation = [
  { name: 'General Fund', value: 21435000 },
  { name: 'Water Enterprise', value: 3200000 },
  { name: 'Capital Projects', value: 2800000 },
  { name: 'Special Revenue', value: 1500000 },
];

const FUND_COLORS = ['#5B5FC7', '#26A69A', '#FF7043', '#AB47BC'];

const TOTAL_BUDGET = 21435000;
const YTD_ACTUAL = 15450000;
const VARIANCE = TOTAL_BUDGET - YTD_ACTUAL;
const PCT_SPENT = Math.round((YTD_ACTUAL / TOTAL_BUDGET) * 100);
const FUND_TOTAL = fundAllocation.reduce((sum, f) => sum + f.value, 0);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatMillions(value: number): string {
  return `$${(value / 1_000_000).toFixed(1)}M`;
}

function chartTooltipFormatter(value: number): string {
  return formatCurrency(value);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function renderPieLabel(entry: any): string {
  const pct = ((entry.value / FUND_TOTAL) * 100).toFixed(0);
  return `${entry.name} (${pct}%)`;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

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
    { label: 'Total Line Items', value: 37, color: '#9c27b0' },
  ];

  // Key metrics for the metrics row
  const keyMetrics = [
    {
      label: 'Total Budget',
      value: formatCurrency(TOTAL_BUDGET),
      color: '#5B5FC7',
      sub: 'FY 2025-26',
    },
    {
      label: 'YTD Actual',
      value: formatCurrency(YTD_ACTUAL),
      color: '#26A69A',
      sub: '9 months elapsed',
    },
    {
      label: 'Variance',
      value: formatCurrency(VARIANCE),
      color: '#FF7043',
      sub: `${100 - PCT_SPENT}% remaining`,
    },
    {
      label: '% Spent',
      value: `${PCT_SPENT}%`,
      color: PCT_SPENT > 80 ? '#e53935' : '#26A69A',
      sub: 'of total budget',
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <PageHeader title="Dashboard" />

      {/* Summary Cards */}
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

      {/* Key Metrics Row */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2, mt: 3 }}>
        {keyMetrics.map((metric) => (
          <Card key={metric.label}>
            <CardContent>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {metric.label}
              </Typography>
              <Typography variant="h5" sx={{ color: metric.color, fontWeight: 600 }}>
                {metric.value}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {metric.sub}
              </Typography>
              {metric.label === '% Spent' && (
                <LinearProgress
                  variant="determinate"
                  value={PCT_SPENT}
                  sx={{
                    mt: 1,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: '#e0e0e0',
                    '& .MuiLinearProgress-bar': { backgroundColor: metric.color },
                  }}
                />
              )}
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Charts - 2x2 Grid */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 3,
          mt: 3,
        }}
      >
        {/* Budget vs Actual by Department */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Budget vs Actual by Department
            </Typography>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart
                data={departmentBudgetVsActual}
                margin={{ top: 10, right: 20, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="department" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={formatMillions} tick={{ fontSize: 11 }} />
                <Tooltip formatter={chartTooltipFormatter} />
                <Legend verticalAlign="top" />
                <Bar dataKey="budget" name="Budget" fill="#5B5FC7" radius={[4, 4, 0, 0]} />
                <Bar dataKey="actual" name="Actual" fill="#26A69A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Monthly Spending Trend */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Monthly Spending Trend
            </Typography>
            <ResponsiveContainer width="100%" height={320}>
              <LineChart
                data={monthlyTrend}
                margin={{ top: 10, right: 20, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={formatMillions} tick={{ fontSize: 11 }} />
                <Tooltip formatter={chartTooltipFormatter} />
                <Legend verticalAlign="top" />
                <Line
                  type="monotone"
                  dataKey="budget"
                  name="Budget"
                  stroke="#5B5FC7"
                  strokeDasharray="6 3"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="actual"
                  name="Actual"
                  stroke="#26A69A"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#26A69A' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Budget Allocation by Fund */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Budget Allocation by Fund
            </Typography>
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={fundAllocation}
                  cx="50%"
                  cy="50%"
                  outerRadius={110}
                  innerRadius={50}
                  dataKey="value"
                  label={renderPieLabel}
                  labelLine={{ stroke: '#999' }}
                >
                  {fundAllocation.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={FUND_COLORS[index % FUND_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={chartTooltipFormatter} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Spending by Category - summary card */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Department Spending Overview
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 1 }}>
              {departmentBudgetVsActual.map((dept) => {
                const pct = Math.round((dept.actual / dept.budget) * 100);
                return (
                  <Box key={dept.department}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="body2">{dept.department}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {pct}% spent
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={pct}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: '#e0e0e0',
                        '& .MuiLinearProgress-bar': {
                          backgroundColor: pct > 85 ? '#e53935' : pct > 70 ? '#FF7043' : '#26A69A',
                          borderRadius: 4,
                        },
                      }}
                    />
                  </Box>
                );
              })}
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Recent Budgets */}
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
