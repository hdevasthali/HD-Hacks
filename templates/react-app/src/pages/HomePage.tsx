import { Box, Card, Typography } from '@mui/material';
import { Effect } from 'effect';

import { PageHeader } from '@opengov/components-page-header';
import { Result } from '@opengov/components-result';

import { ApiClient } from '../api/client';
import { useEffectQuery } from '../api/runtime';
import { greetingKeys } from '../hooks/greeting/greeting.keys';

export function HomePage() {
  const { data, error, isLoading } = useEffectQuery({
    queryKey: greetingKeys.hello(),
    effect: Effect.gen(function* () {
      const client = yield* ApiClient;
      return yield* client.greeting.hello();
    }),
  });

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Card sx={{ py: 4, px: 2 }}>
          <Result
            status="error"
            title="Error"
            subTitle="Failed to load greeting. Is the API server running?"
          />
        </Card>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <PageHeader title="Home" />

      {isLoading ? (
        <Typography color="text.secondary">Loading...</Typography>
      ) : (
        <Card sx={{ p: 3, mt: 2 }}>
          <Typography variant="h6">{data?.message}</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            This is the standalone React app template. It uses a mock API layer by default. Connect
            a real backend by swapping the layer in your runtime provider.
          </Typography>
        </Card>
      )}
    </Box>
  );
}
