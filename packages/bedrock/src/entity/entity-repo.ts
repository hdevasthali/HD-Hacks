import { Effect, ParseResult, Schema } from 'effect';

import { EntityResponseSchema, PlatformEntityApiService } from '../platform/platform-entity';
import { type EntityId, EntityNotFoundError, EntitySchema } from './entity';

const entityResponseToEntitySchema = Schema.transformOrFail(EntityResponseSchema, EntitySchema, {
  decode: (response) =>
    Effect.succeed({
      id: response.id,
    }),
  encode: (entity, _options, ast) =>
    Effect.fail(
      new ParseResult.Forbidden(ast, entity, 'Entity to API Entity response not supported'),
    ),
});

const excludeInactive = (
  entity: typeof EntityResponseSchema.Type,
): Effect.Effect<typeof EntityResponseSchema.Type, EntityNotFoundError> =>
  entity.active ? Effect.succeed(entity) : new EntityNotFoundError({ entityId: entity.id });

export class EntityRepo extends Effect.Service<EntityRepo>()(
  '@opengov/bedrock/entity-repo/EntityRepo',
  {
    effect: Effect.gen(function* () {
      const platformEntityApiService = yield* PlatformEntityApiService;

      const findById = (id: EntityId) =>
        platformEntityApiService
          .getByUuid({ uuid: id })
          .pipe(
            Effect.flatMap(excludeInactive),
            Effect.flatMap(Schema.decode(entityResponseToEntitySchema)),
            Effect.orDie,
            Effect.withSpan('EntityRepo.findById', { attributes: { id } }),
          );

      const findBySlug = (slug: string) =>
        platformEntityApiService
          .getBySlug({ slug })
          .pipe(
            Effect.flatMap(excludeInactive),
            Effect.flatMap(Schema.decode(entityResponseToEntitySchema)),
            Effect.orDie,
            Effect.withSpan('EntityRepo.findBySlug', { attributes: { slug } }),
          );

      return {
        findById,
        findBySlug,
      };
    }),
    dependencies: [PlatformEntityApiService.Default],
  },
) {}
