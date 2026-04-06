import { Effect } from 'effect';

import type { EntityId } from './entity';
import { EntityRepo } from './entity-repo';

/**
 * Service for interacting with Platform entities.
 *
 * If your view of an entity is more complex than what this handles, you may
 * need to implement your own `MyAppEntityService` and repo that uses your
 * entity interface.
 */
export class EntityService extends Effect.Service<EntityService>()('EntityService', {
  effect: Effect.gen(function* () {
    const repo = yield* EntityRepo;
    return {
      findById: (id: EntityId) =>
        repo.findById(id).pipe(Effect.withSpan('EntityService.findById', { attributes: { id } })),
      findBySlug: (slug: string) =>
        repo
          .findBySlug(slug)
          .pipe(Effect.withSpan('EntityService.findBySlug', { attributes: { slug } })),
    };
  }),
  dependencies: [EntityRepo.Default],
}) {}
