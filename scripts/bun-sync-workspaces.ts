#!/usr/bin/env bun
import { FileSystem, Path } from '@effect/platform';
import { NodeContext, NodeRuntime } from '@effect/platform-node';
import { Data, Effect, Schema } from 'effect';

const LOCK_PATH = 'bun.lock' as const;
const PACKAGES_DIR = 'packages' as const;

class SyncWorkspacesError extends Data.TaggedError('SyncWorkspacesError')<{
  readonly message: string;
  readonly cause?: unknown;
}> {
  static readonly fromCause = (message: string) => (cause: unknown) =>
    new SyncWorkspacesError({ message, cause });
  static readonly mapTo = (message: string) => Effect.mapError(this.fromCause(message));
}

const PackageJsonSchema = Schema.parseJson(
  Schema.Struct({
    version: Schema.String,
  }),
);

const readVersionMap = Effect.fn('readVersionMap')(function* () {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const cwd = yield* Effect.sync(() => process.cwd());

  const packagesDir = path.join(cwd, PACKAGES_DIR);

  const versionMap = new Map<string, string>();

  const entries = yield* fs
    .readDirectory(packagesDir)
    .pipe(SyncWorkspacesError.mapTo('Failed to read packages directory'));

  for (const name of entries) {
    const pkgJsonPath = path.join(packagesDir, name, 'package.json');
    const exists = yield* fs.exists(pkgJsonPath);
    if (!exists) {
      yield* Effect.logWarning(`No package.json found in dir ${name}`);
      continue;
    }

    const pkgJson = yield* fs.readFileString(pkgJsonPath);
    const parsed = yield* Schema.decode(PackageJsonSchema)(pkgJson).pipe(
      SyncWorkspacesError.mapTo('Failed to parse package.json'),
    );

    versionMap.set(name, parsed.version);
  }

  return versionMap;
});

const syncLockfileVersions = Effect.fn('syncLockfileVersions')(function* (
  versionMap: Map<string, string>,
) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const cwd = yield* Effect.sync(() => process.cwd());

  const lockPath = path.join(cwd, LOCK_PATH);

  // This regex looks for: "packages/FOLDERNAME": { ... "version": "OLD_VER"
  const regex = /("packages\/([^"]+)"\s*:\s*\{[^}]*?"version"\s*:\s*")([^"]*)(")/g;

  const lockContent = yield* fs.readFileString(lockPath);

  let updatedEntries = 0;
  const updatedContent = lockContent.replace(
    regex,
    (match, prefix, pkgName, oldVersion, suffix) => {
      const newVersion = versionMap.get(pkgName);
      if (!newVersion) return match;
      if (newVersion !== oldVersion) updatedEntries += 1;
      return `${prefix}${newVersion}${suffix}`;
    },
  );

  if (updatedEntries === 0) {
    yield* Effect.log(`No changes needed in ${LOCK_PATH}`);
    return { lockPath, updatedEntries };
  }

  yield* fs.writeFileString(lockPath, updatedContent);

  return { lockPath, updatedEntries };
});

const program = Effect.gen(function* () {
  const versionMap = yield* readVersionMap();

  const workspaceCount = Object.keys(versionMap).length;
  yield* Effect.log(`Found ${workspaceCount} workspace package(s) in ${PACKAGES_DIR}`);

  const { lockPath, updatedEntries } = yield* syncLockfileVersions(versionMap);

  yield* Effect.log(`Updated ${updatedEntries} lockfile entr(y/ies) in ${lockPath}`);
});

program.pipe(Effect.scoped, Effect.provide(NodeContext.layer), NodeRuntime.runMain);
