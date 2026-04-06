import { Box, Button, Card, CardContent, MenuItem, Stack, TextField } from '@mui/material';
import { Effect, Schema } from 'effect';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

import { EntitySlugSchema } from '@opengov/bedrock';
import { PageHeader } from '@opengov/components-page-header';
import { Result } from '@opengov/components-result';
import { TodoIdSchema, TodoStatus, type TodoId } from '@opengov/template-monorepo-domain';

import { ApiClient } from '../api/client';
import { useEffectMutation, useEffectQuery } from '../api/runtime';
import { todoKeys } from '../hooks/todo/todo.keys';
import { useParamsSchemaSync } from '../hooks/useParamsSchema';

const TodoFormPageParamsSchema = Schema.Struct({
  entitySlug: EntitySlugSchema,
  id: TodoIdSchema.pipe(Schema.optional),
});

export function TodoFormPage() {
  const navigate = useNavigate();
  const { entitySlug, id } = useParamsSchemaSync(TodoFormPageParamsSchema);
  const isEditing = Boolean(id);

  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TodoStatus>(TodoStatus.Pending);

  // Load existing todo when editing
  const { data: existingTodo, error: loadError } = useEffectQuery({
    queryKey: todoKeys.detail(id),
    effect: Effect.gen(function* () {
      if (!id) return undefined;
      const client = yield* ApiClient;
      return yield* client.todo.findById({
        path: { entitySlug: entitySlug, id },
      });
    }),
    enabled: isEditing,
  });

  useEffect(() => {
    if (existingTodo) {
      setDescription(existingTodo.description);
      setStatus(existingTodo.status);
    }
  }, [existingTodo]);

  const createMutation = useEffectMutation({
    mutationKey: todoKeys.create,
    fn: (input: { description: string; status: TodoStatus }) =>
      Effect.gen(function* () {
        const client = yield* ApiClient;
        return yield* client.todo.create({
          path: { entitySlug: entitySlug },
          payload: input,
        });
      }),
  });

  const updateMutation = useEffectMutation({
    mutationKey: todoKeys.update,
    fn: (input: { id: TodoId; description: string; status: TodoStatus }) =>
      Effect.gen(function* () {
        const client = yield* ApiClient;
        return yield* client.todo.update({
          path: { entitySlug: entitySlug, id: input.id },
          payload: { description: input.description, status: input.status },
        });
      }),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing && id) {
      updateMutation.mutate({ id, description, status }, { onSuccess: () => navigate('..') });
    } else {
      createMutation.mutate({ description, status }, { onSuccess: () => navigate('..') });
    }
  };

  if (loadError) {
    return (
      <Box sx={{ p: 3 }}>
        <Card sx={{ py: 4, px: 2 }}>
          <Result status="error" title="Error" subTitle="Failed to load todo." />
        </Card>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <PageHeader title={isEditing ? 'Edit Todo' : 'New Todo'} />

      <Card sx={{ mt: 2, maxWidth: 600 }}>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Stack spacing={3}>
              <TextField
                label="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                fullWidth
              />
              <TextField
                label="Status"
                value={status}
                onChange={(e) => setStatus(e.target.value as TodoStatus)}
                select
                fullWidth
              >
                {Object.values(TodoStatus).map((s) => (
                  <MenuItem key={s} value={s}>
                    {s}
                  </MenuItem>
                ))}
              </TextField>
              <Stack direction="row" spacing={2}>
                <Button type="submit" variant="contained">
                  {isEditing ? 'Update' : 'Create'}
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
