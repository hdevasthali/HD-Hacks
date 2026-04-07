import { Effect } from 'effect';

import {
  Authorization,
} from '@opengov/bedrock';
import {
  BudgetPermissions,
} from '@opengov/template-monorepo-domain';
import { CoaAccountRepo } from '@opengov/template-monorepo-repo';

export class CoaService extends Effect.Service<CoaService>()('CoaService', {
  effect: Effect.gen(function* () {
    const repo = yield* CoaAccountRepo;
    return {
      searchAccounts: (query?: string) =>
        repo
          .searchAccounts(query ?? '')
          .pipe(
            Authorization.requiring(BudgetPermissions.Read),
            Effect.withSpan('CoaService.searchAccounts', { attributes: { query } }),
          ),
      findAccountByString: (formatted: string) =>
        repo
          .findByAccountString(formatted)
          .pipe(
            Authorization.requiring(BudgetPermissions.Read),
            Effect.withSpan('CoaService.findAccountByString', { attributes: { formatted } }),
          ),
    };
  }),
  dependencies: [CoaAccountRepo.Default],
}) {}
