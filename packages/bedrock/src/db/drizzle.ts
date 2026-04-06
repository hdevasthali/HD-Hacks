import { boolean, text, timestamp, uuid } from 'drizzle-orm/pg-core';

/**
 * A set of columns that are used to track creation and modification actors and
 * timestamps.
 */
export const authorshipColumns = {
  createdBy: uuid('created_by').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  updatedBy: uuid('updated_by').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
};

/**
 * A set of columns that can act as a base for entity tables.
 */
export const entityColumns = {
  id: uuid().primaryKey().notNull(),
  name: text('name').notNull(),
  disabled: boolean('disabled').notNull().default(false),
};
