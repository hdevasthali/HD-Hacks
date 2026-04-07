import { HttpApiBuilder } from '@effect/platform';
import { Effect, Layer } from 'effect';

import { withBaseErrorHandlers } from '@opengov/bedrock';
import { withTenantIsolation } from '@opengov/bedrock/server';
import { BudgetBuilderApiV1 } from '@opengov/template-monorepo-api-protocol';
import { DepartmentService, CoaService } from '@opengov/template-monorepo-services';

export const ReferenceDataApiLive = HttpApiBuilder.group(
  BudgetBuilderApiV1,
  'referenceData',
  (handlers) =>
    handlers
      .handle('listDepartments', () =>
        Effect.flatMap(DepartmentService, (service) => service.findMany()).pipe(
          withTenantIsolation,
          withBaseErrorHandlers,
        ),
      )
      .handle('searchAccounts', () =>
        Effect.flatMap(CoaService, (service) => service.searchAccounts('')).pipe(
          withTenantIsolation,
          withBaseErrorHandlers,
        ),
      ),
).pipe(Layer.provide(DepartmentService.Default), Layer.provide(CoaService.Default));
