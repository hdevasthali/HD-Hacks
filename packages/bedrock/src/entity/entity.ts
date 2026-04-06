import { HttpApiSchema } from '@effect/platform';
import { Model } from '@effect/sql';
import { Context, Schema } from 'effect';

/**
 * The UUID of a Platform entity.
 */
export const EntityIdSchema = Schema.UUID.pipe(Schema.brand('EntityId')).pipe(
  Schema.annotations({
    description: 'The UUID of the Platform entity',
  }),
);
/**
 * The UUID of a Platform entity.
 */
export type EntityId = typeof EntityIdSchema.Type;

/**
 * Kebab-case, subdomain-safe identifier for an entity used in URLs.
 * Pattern: one or more segments of lowercase letters/digits separated by a single hyphen.
 * Max length 63 to align with DNS label limits.
 */
export const EntitySlugSchema = Schema.String.pipe(
  Schema.pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  Schema.minLength(1),
  Schema.maxLength(63),
  Schema.brand('EntitySlug'),
).pipe(
  Schema.annotations({
    description: 'URL-safe entity identifier (kebab-case, subdomain-safe)',
  }),
);
export type EntitySlug = typeof EntitySlugSchema.Type;

export const EntitySchema = Schema.Struct({
  id: EntityIdSchema,
});

/**
 * A set of model fields that can act as a base for entity models.
 */
export const entityModelFields = {
  id: Model.GeneratedByApp(EntityIdSchema),
  name: Schema.Trim.pipe(Schema.nonEmptyString()),
  disabled: Schema.Boolean,
};

/**
 * Entity (aka tenant) context.
 *
 * It is used by services to correctly constrain operations (e.g. db queries) to
 * the current entity.
 */
export class EntityContext extends Context.Tag('EntityContext')<
  EntityContext,
  typeof EntitySchema.Type
>() {}

export class EntityNotFoundError extends Schema.TaggedError<EntityNotFoundError>(
  'EntityNotFoundError',
)(
  'EntityNotFoundError',
  {
    entityId: Schema.String,
  },
  HttpApiSchema.annotations({ status: 404 }),
) {}
