#!/usr/bin/env bun

import { Command, Span } from '@effect/cli';
import { BunContext, BunRuntime } from '@effect/platform-bun';
import { Console, Effect, pipe } from 'effect';

import { makeOpenApiSpec } from '../src/index';

const generateOpenApiSpecCommand = Command.make('generate-openapi-spec', {}, () =>
  pipe(makeOpenApiSpec(), (spec) => JSON.stringify(spec, null, 2), Console.log),
);

const program = Command.run(generateOpenApiSpecCommand, {
  name: 'generate-openapi-spec',
  version: '1.0.0',
  summary: Span.text('Generate OpenAPI specification JSON to stdout'),
})(process.argv);

program.pipe(Effect.provide(BunContext.layer), BunRuntime.runMain);
