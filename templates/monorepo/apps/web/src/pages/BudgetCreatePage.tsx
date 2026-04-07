import { Box, Button, Card, CardContent, MenuItem, Stack, TextField } from '@mui/material';
import { Effect } from 'effect';
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { PageHeader } from '@opengov/components-page-header';
import {
  BudgetStatus,
  BudgetType,
  type BudgetId,
  type BudgetStatus as BudgetStatusType,
  type BudgetType as BudgetTypeType,
} from '@opengov/template-monorepo-domain';

import { ApiClient } from '../api/client';
import { useEffectMutation } from '../api/runtime';
import { budgetKeys } from '../hooks/budget/budget.keys';
import { useEntitySlug } from '../hooks/useEntitySlug';

export function BudgetCreatePage() {
  const entitySlug = useEntitySlug();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [fiscalYear, setFiscalYear] = useState(2026);
  const [budgetType, setBudgetType] = useState<BudgetTypeType>(BudgetType.Operating);
  const [description, setDescription] = useState('');

  const createMutation = useEffectMutation({
    mutationKey: budgetKeys.create,
    fn: (input: {
      name: string;
      fiscalYear: number;
      budgetType: BudgetTypeType;
      status: BudgetStatusType;
      description: string | null;
      templateBudgetId: BudgetId | null;
    }) =>
      Effect.gen(function* () {
        const client = yield* ApiClient;
        return yield* client.budget.create({
          path: { entitySlug },
          payload: input,
        });
      }),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(
      {
        name,
        fiscalYear,
        budgetType,
        status: BudgetStatus.Draft,
        description: description || null,
        templateBudgetId: null,
      },
      {
        onSuccess: (budget) => {
          navigate(`../${budget.id}`);
        },
      },
    );
  };

  return (
    <Box sx={{ p: 3 }}>
      <PageHeader title="Create Budget" />

      <Card sx={{ mt: 2, maxWidth: 600 }}>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Stack spacing={3}>
              <TextField
                label="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                fullWidth
              />
              <TextField
                label="Fiscal Year"
                type="number"
                value={fiscalYear}
                onChange={(e) => setFiscalYear(Number(e.target.value))}
                required
                fullWidth
              />
              <TextField
                label="Budget Type"
                value={budgetType}
                onChange={(e) => setBudgetType(e.target.value as BudgetTypeType)}
                select
                fullWidth
              >
                {Object.values(BudgetType).map((t) => (
                  <MenuItem key={t} value={t}>
                    {t}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                multiline
                rows={3}
                fullWidth
              />
              <Stack direction="row" spacing={2}>
                <Button type="submit" variant="contained" disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Creating...' : 'Create Budget'}
                </Button>
                <Button variant="outlined" onClick={() => navigate('..')}>
                  Cancel
                </Button>
              </Stack>
            </Stack>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}
