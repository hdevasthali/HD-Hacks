import { Model } from '@effect/sql';

import { PlatformUserIdSchema } from '../platform/platform-auth/platform-user-principal';

/**
 * A set of standard fields to track who created and last updated a record, and
 * when.
 */
export const authorshipModelFields = {
  createdAt: Model.DateTimeInsert,
  createdBy: Model.GeneratedByApp(PlatformUserIdSchema),
  updatedAt: Model.DateTimeUpdate,
  updatedBy: Model.GeneratedByApp(PlatformUserIdSchema),
};
