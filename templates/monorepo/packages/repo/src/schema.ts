import { pgEnum, pgTable, text, uuid } from 'drizzle-orm/pg-core';

import { authorshipColumns, entityColumns, pgTenantIsolationPolicy } from '@opengov/bedrock/server';
import { TodoStatus } from '@opengov/template-monorepo-domain';

export const todoStatusEnum = pgEnum('todo_status', TodoStatus);

export const todo = pgTable(
  'todos',
  {
    id: uuid().primaryKey().notNull().defaultRandom(),
    entityId: uuid('entity_id').notNull(),
    description: text('description').notNull(),
    status: todoStatusEnum('status').notNull(),
    ...authorshipColumns,
  },
  () => [pgTenantIsolationPolicy],
);
// enableRLS() mutates in-place; called separately to preserve PgTableWithColumns type for repo usage.
todo.enableRLS();

export const entity = pgTable('entities', {
  ...entityColumns,
  ...authorshipColumns,
});
