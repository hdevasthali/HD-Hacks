import { Effect } from 'effect';

import {
  Authorization,
  EntityContext,
  mapNotFound,
  PlatformPrincipalContext,
} from '@opengov/bedrock';
import {
  type TodoId,
  TodoModel,
  TodoNotFoundError,
  TodoPermissions,
} from '@opengov/template-monorepo-domain';
import { TodoRepo } from '@opengov/template-monorepo-repo';

// Learning notes: services own the business logic and validation rules (leaning
// on models when possible), including authorization. It is very important to
// the maintainability of a project in the long run that business logic is not
// spread outside of services.
//
// A very simple service will do little more than inject some additional fields
// into its input, like the entity information and the actor, before passing it
// along to a repo, which will take care of interfacing with the database.
//
// A more complex service will have methods specific to the business object, not
// necessarily mapping directly to a single repo method.
//
// Tips:
// - Create only methods that are actually going to be used.
// - Use the "json" schemas from domain models for input (e.g.
//   `TodoModel.jsonCreate`).
// - Prefer obtaining references to shared dependencies at the top; this will
//   make it so that you can provide a test implementation (or alternative
//   implementations) of this service without having to provide these services.
export class TodoService extends Effect.Service<TodoService>()('TodoService', {
  effect: Effect.gen(function* () {
    const repo = yield* TodoRepo;
    return {
      create: Effect.fn(
        function* (create: typeof TodoModel.jsonCreate.Type) {
          const entity = yield* EntityContext;
          const principal = yield* PlatformPrincipalContext;
          return yield* repo.insert(
            TodoModel.insert.make({
              ...create,
              entityId: entity.id,
              ...principal.asCreator(),
            }),
          );
        },
        (eff, create) =>
          eff.pipe(
            Authorization.requiring(TodoPermissions.Create),
            Effect.withSpan('TodoService.create', { attributes: { create } }),
          ),
      ),
      update: Effect.fn(
        function* (id: TodoId, update: typeof TodoModel.jsonUpdate.Type) {
          const principal = yield* PlatformPrincipalContext;
          return yield* repo.findById(id).pipe(
            mapNotFound(() => new TodoNotFoundError({ id })),
            Effect.andThen((previous) =>
              repo.update(
                TodoModel.update.make({
                  ...previous,
                  ...update,
                  ...principal.asUpdater(),
                  updatedAt: undefined,
                }),
              ),
            ),
          );
        },
        (eff, id, update) =>
          eff.pipe(
            Authorization.requiring(TodoPermissions.Update),
            Effect.withSpan('TodoService.update', { attributes: { id, update } }),
          ),
      ),
      delete: (id: TodoId) =>
        repo
          .delete(id)
          .pipe(
            Authorization.requiring(TodoPermissions.Delete),
            Effect.withSpan('TodoService.delete', { attributes: { id } }),
          ),
      findById: (id: TodoId) =>
        repo.findById(id).pipe(
          mapNotFound(() => new TodoNotFoundError({ id })),
          Authorization.requiring(TodoPermissions.Read),
          Effect.withSpan('TodoService.findById', { attributes: { id } }),
        ),
      findMany: () =>
        repo
          .findMany()
          .pipe(
            Authorization.requiring(TodoPermissions.Read),
            Effect.withSpan('TodoService.findMany'),
          ),
    };
  }),
  dependencies: [TodoRepo.Default],
}) {}
