import {
  Box,
  Button,
  Card,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { Effect, Schema } from 'effect';
import { useNavigate } from 'react-router';

import { EntitySlugSchema } from '@opengov/bedrock';
import { PageHeader } from '@opengov/components-page-header';
import { Result } from '@opengov/components-result';
import { Delete, Pencil, Plus } from '@opengov/react-capital-assets';
import type { TodoId } from '@opengov/template-monorepo-domain';

import { ApiClient } from '../api/client';
import { useEffectMutation, useEffectQuery } from '../api/runtime';
import { todoKeys } from '../hooks/todo/todo.keys';
import { useParamsSchemaSync } from '../hooks/useParamsSchema';

const TodoListPageParamsSchema = Schema.Struct({
  entitySlug: EntitySlugSchema,
});

export function TodoListPage() {
  const { entitySlug } = useParamsSchemaSync(TodoListPageParamsSchema);
  const navigate = useNavigate();

  const {
    data: todos,
    error,
    isLoading,
  } = useEffectQuery({
    queryKey: todoKeys.list(entitySlug),
    effect: Effect.gen(function* () {
      const client = yield* ApiClient;
      return yield* client.todo.findMany({ path: { entitySlug: entitySlug } });
    }),
  });

  const deleteMutation = useEffectMutation({
    mutationKey: todoKeys.delete,
    fn: (id: TodoId) =>
      Effect.gen(function* () {
        const client = yield* ApiClient;
        return yield* client.todo.delete({ path: { entitySlug: entitySlug, id } });
      }),
  });

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Card sx={{ py: 4, px: 2 }}>
          <Result
            status="error"
            title="Error"
            subTitle="Failed to load todos. Is the API server running?"
          />
        </Card>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <PageHeader
        title="Todos"
        actions={[
          <Button
            key="new"
            variant="contained"
            startIcon={<Plus />}
            onClick={() => navigate('new')}
          >
            New Todo
          </Button>,
        ]}
      />

      {isLoading ? (
        <Typography color="text.secondary">Loading...</Typography>
      ) : !todos?.length ? (
        <Card sx={{ py: 4, px: 2 }}>
          <Result
            status="info"
            title="No todos yet"
            subTitle="Create your first todo to get started."
          />
        </Card>
      ) : (
        <TableContainer component={Card}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Description</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {todos.map((todo) => (
                <TableRow key={todo.id}>
                  <TableCell>{todo.description}</TableCell>
                  <TableCell>{todo.status}</TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => navigate(`${todo.id}/edit`)}>
                      <Pencil />
                    </IconButton>
                    <IconButton size="small" onClick={() => deleteMutation.mutate(todo.id)}>
                      <Delete />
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
