import { pipe, Schema } from 'effect';
import { useParams } from 'react-router';

import { EntitySlugSchema, type EntitySlug } from '@opengov/bedrock';

const EntitySlugParamsSchema = Schema.Struct({
  entitySlug: EntitySlugSchema,
});

export function useEntitySlug(): EntitySlug {
  const { entitySlug } = pipe(useParams(), Schema.decodeUnknownSync(EntitySlugParamsSchema));
  return entitySlug;
}
