import { Box, Card, CardContent, Chip, Tab, Tabs, Typography } from '@mui/material';
import { Effect, Schema } from 'effect';
import { useState } from 'react';

import { EntitySlugSchema } from '@opengov/bedrock';
import { PageHeader } from '@opengov/components-page-header';
import { Result } from '@opengov/components-result';
import { BudgetIdSchema } from '@opengov/template-monorepo-domain';

import { ApiClient } from '../api/client';
import { useEffectQuery } from '../api/runtime';
import { budgetKeys } from '../hooks/budget/budget.keys';
import { useParamsSchemaSync } from '../hooks/useParamsSchema';
import { statusChipColor } from '../utils/status-colors';
import { ApprovalsTab } from './ApprovalsTab';
import { LineItemsTab } from './LineItemsTab';
import { PositionsTab } from './PositionsTab';

const BudgetDetailParamsSchema = Schema.Struct({
  entitySlug: EntitySlugSchema,
  id: BudgetIdSchema,
});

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
        <Tab label="Line Items" />
        <Tab label="Positions" />
        <Tab label="Approvals" />
      </Tabs>

      {tabIndex === 0 && <LineItemsTab budgetId={id} entitySlug={entitySlug} />}
      {tabIndex === 1 && <PositionsTab budgetId={id} entitySlug={entitySlug} />}
      {tabIndex === 2 && <ApprovalsTab budgetId={id} entitySlug={entitySlug} />}
    </Box>
  );
}
