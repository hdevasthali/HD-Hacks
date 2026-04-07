import { Model } from '@effect/sql';
import { Schema } from 'effect';

import { authorshipModelFields, EntityIdSchema } from '@opengov/bedrock';

import { FiscalPeriodIdSchema } from './fiscal-period';
import { FiscalYearIdSchema } from './fiscal-year';

export const JournalEntryStatus = {
  Draft: 'Draft',
  Posted: 'Posted',
  Posting: 'Posting',
  Error: 'Error',
  Unposted: 'Unposted',
  PendingApproval: 'PendingApproval',
  Approved: 'Approved',
  Rejected: 'Rejected',
} as const;
export const JournalEntryStatusSchema = Schema.Literal(
  ...Object.values(JournalEntryStatus),
);
export type JournalEntryStatus = typeof JournalEntryStatusSchema.Type;

export const GlJournalEntryIdSchema = Schema.UUID.pipe(
  Schema.brand('GlJournalEntryId'),
);
export type GlJournalEntryId = typeof GlJournalEntryIdSchema.Type;

export class GlJournalEntryModel extends Model.Class<GlJournalEntryModel>(
  'GlJournalEntryModel',
)({
  id: Model.Generated(GlJournalEntryIdSchema),
  entityId: Model.GeneratedByApp(EntityIdSchema),
  jeNumber: Schema.Int,
  jeUuid: Schema.UUID,
  jeDate: Schema.DateTimeUtc,
  status: JournalEntryStatusSchema,
  jeSourceValue: Schema.String,
  ledgerTypeValue: Schema.String,
  transactionTypeValue: Schema.String,
  shortDescription: Schema.NullOr(Schema.String),
  fiscalYearId: FiscalYearIdSchema,
  fiscalPeriodId: FiscalPeriodIdSchema,
  ...authorshipModelFields,
}) {}
