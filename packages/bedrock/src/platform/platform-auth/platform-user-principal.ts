import { Schema } from 'effect';

export const PlatformUserIdSchema = Schema.UUID.pipe(Schema.brand('PlatformUserId'));
export type PlatformUserId = typeof PlatformUserIdSchema.Type;

export class PlatformUserPrincipalSchema extends Schema.Class<PlatformUserPrincipalSchema>(
  'PlatformUserPrincipalSchema',
)({
  id: PlatformUserIdSchema,
  urn: Schema.String,
  email: Schema.String,
  delphiusRole: Schema.String.pipe(Schema.optional),
}) {
  asCreator = () => ({
    createdBy: this.id,
    updatedBy: this.id,
  });
  asUpdater = () => ({
    updatedBy: this.id,
  });
}
