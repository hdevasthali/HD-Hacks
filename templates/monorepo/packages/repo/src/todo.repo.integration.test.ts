import { describe, expect, it } from 'bun:test';
import { Effect, Option } from 'effect';

import { EntityIdSchema, PlatformUserIdSchema } from '@opengov/bedrock';
import { withTenantIsolationBypass } from '@opengov/bedrock/server';
import { TodoModel, TodoStatus } from '@opengov/template-monorepo-domain';

import { integrationTestRuntime } from '../testing/integration-test-bun.js';
import { TodoRepo } from './todo.repo.js';

const actorId = PlatformUserIdSchema.make('00000000-0000-0000-0000-000000000001');
const entityId = EntityIdSchema.make('00000000-0000-0000-0000-000000000002');

const runtime = integrationTestRuntime();

describe('TodoRepo', () => {
  describe('with SqlTest layer', () => {
    it('should insert and findById a todo', () =>
      Effect.gen(function* () {
        const repo = yield* TodoRepo;

        const inserted = yield* repo.insert(
          TodoModel.insert.make({
            entityId,
            description: 'Test todo',
            status: TodoStatus.Pending,
            createdBy: actorId,
            updatedBy: actorId,
          }),
        );

        expect(inserted.id).toBeDefined();
        expect(inserted.description).toBe('Test todo');
        expect(inserted.status).toBe(TodoStatus.Pending);

        const foundById = yield* repo.findById(inserted.id);
        expect(Option.isSome(foundById)).toBe(true);
        expect(Option.getOrThrow(foundById).description).toBe('Test todo');
      }).pipe(withTenantIsolationBypass, Effect.provide(TodoRepo.Default), runtime.runPromise));

    it('should update a todo', () =>
      Effect.gen(function* () {
        const repo = yield* TodoRepo;

        const inserted = yield* repo.insert(
          TodoModel.insert.make({
            entityId,
            description: 'Original',
            status: TodoStatus.Pending,
            createdBy: actorId,
            updatedBy: actorId,
          }),
        );

        const updated = yield* repo.update(
          TodoModel.update.make({
            ...inserted,
            description: 'Updated',
            status: TodoStatus.InProgress,
            updatedBy: actorId,
            updatedAt: undefined,
          }),
        );

        expect(updated.description).toBe('Updated');
        expect(updated.status).toBe(TodoStatus.InProgress);
      }).pipe(withTenantIsolationBypass, Effect.provide(TodoRepo.Default), runtime.runPromise));

    it('should findMany todos', () =>
      Effect.gen(function* () {
        const repo = yield* TodoRepo;

        yield* repo.insert(
          TodoModel.insert.make({
            entityId,
            description: 'First',
            status: TodoStatus.Pending,
            createdBy: actorId,
            updatedBy: actorId,
          }),
        );

        yield* repo.insert(
          TodoModel.insert.make({
            entityId,
            description: 'Second',
            status: TodoStatus.Completed,
            createdBy: actorId,
            updatedBy: actorId,
          }),
        );

        const many = yield* repo.findMany();
        expect(many.length).toBeGreaterThanOrEqual(2);
        const descriptions = many.map((t) => t.description);
        expect(descriptions).toContain('First');
        expect(descriptions).toContain('Second');
      }).pipe(withTenantIsolationBypass, Effect.provide(TodoRepo.Default), runtime.runPromise));

    it('should delete a todo', () =>
      Effect.gen(function* () {
        const repo = yield* TodoRepo;

        const inserted = yield* repo.insert(
          TodoModel.insert.make({
            entityId,
            description: 'To delete',
            status: TodoStatus.Pending,
            createdBy: actorId,
            updatedBy: actorId,
          }),
        );

        yield* repo.delete(inserted.id);

        const found = yield* repo.findById(inserted.id);
        expect(Option.isNone(found)).toBe(true);
      }).pipe(withTenantIsolationBypass, Effect.provide(TodoRepo.Default), runtime.runPromise));

    it('should insertVoid a todo', () =>
      Effect.gen(function* () {
        const repo = yield* TodoRepo;

        const insertData = TodoModel.insert.make({
          entityId,
          description: 'Insert void test',
          status: TodoStatus.Pending,
          createdBy: actorId,
          updatedBy: actorId,
        });

        yield* repo.insertVoid(insertData);

        const allTodos = yield* repo.findMany();
        const found = allTodos.find((t) => t.description === 'Insert void test');
        expect(found).toBeDefined();
        expect(found?.description).toBe('Insert void test');
        expect(found?.status).toBe(TodoStatus.Pending);
      }).pipe(withTenantIsolationBypass, Effect.provide(TodoRepo.Default), runtime.runPromise));

    it('should updateVoid a todo', () =>
      Effect.gen(function* () {
        const repo = yield* TodoRepo;

        const inserted = yield* repo.insert(
          TodoModel.insert.make({
            entityId,
            description: 'Original for updateVoid',
            status: TodoStatus.Pending,
            createdBy: actorId,
            updatedBy: actorId,
          }),
        );

        yield* repo.updateVoid(
          TodoModel.update.make({
            ...inserted,
            description: 'Updated via updateVoid',
            status: TodoStatus.InProgress,
            updatedBy: actorId,
            updatedAt: undefined,
          }),
        );

        const found = yield* repo.findById(inserted.id);
        expect(Option.isSome(found)).toBe(true);
        expect(Option.getOrThrow(found).description).toBe('Updated via updateVoid');
        expect(Option.getOrThrow(found).status).toBe(TodoStatus.InProgress);
      }).pipe(withTenantIsolationBypass, Effect.provide(TodoRepo.Default), runtime.runPromise));
  });
});
