#!/usr/bin/env bun

import { Args, Command, Options, Span } from '@effect/cli';
import { Command as PlatformCommand, FileSystem, Path } from '@effect/platform';
// We use node because bun is compatible with node, so teams can use npx safely
// to start projects.
import { NodeContext, NodeRuntime } from '@effect/platform-node';
import { Effect, Option, String } from 'effect';
import { cp } from 'node:fs/promises';
import { replaceInFile } from 'replace-in-file';

import bedrockPackageJson from '@opengov/bedrock/package.json' with { type: 'json' };

import starterPackageJson from '../package.json' with { type: 'json' };

const copyFromLocal = Effect.fn(function* (
  localBedrockPath: string,
  targetPath: string,
  templateDir: string,
) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;

  yield* Effect.log(`Using local bedrock repository at: ${localBedrockPath}`);

  // Verify the local path exists and contains the template
  const templatePath = path.join(localBedrockPath, templateDir);
  const templateExists = yield* fs.exists(templatePath);

  if (!templateExists) {
    return yield* Effect.fail(
      `Local bedrock path does not contain ${templateDir} directory: ${templatePath}`,
    );
  }

  // Calculate relative path from target project to bedrock repository
  const currentDir = yield* Effect.sync(() => process.cwd());
  const bedrockAbsolutePath = path.isAbsolute(localBedrockPath)
    ? localBedrockPath
    : path.join(currentDir, localBedrockPath);
  const bedrockRelativePath = path.relative(targetPath, bedrockAbsolutePath);
  const bedrockPackagePath = path.join(bedrockRelativePath, 'packages/bedrock');

  const exclude = ['node_modules', '.turbo', 'lib', 'tsconfig.tsbuildinfo'];

  yield* Effect.promise(() =>
    cp(templatePath, targetPath, {
      recursive: true,
      filter: (src) => !exclude.includes(path.basename(src)),
    }),
  );

  return `file:${bedrockPackagePath}`;
});

const copyFromRemote = Effect.fn(function* (
  branchOrTag: string,
  projectName: string,
  targetPath: string,
  templateDir: string,
) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;

  yield* Effect.log(`Using bedrock version: ${bedrockPackageJson.version}`);
  yield* Effect.log(`Using branch/tag: ${branchOrTag}`);
  yield* Effect.log(`Downloading template from GitHub...`);

  // Use OS temp directory
  const tempDir = yield* fs.makeTempDirectoryScoped({
    prefix: `${projectName}-`,
  });

  // Clone the repository
  const cloneCommand = PlatformCommand.make(
    'git',
    'clone',
    '--depth',
    '1',
    '--branch',
    branchOrTag,
    'git@github.com:OpenGov/bedrock.git',
    tempDir,
  ).pipe(PlatformCommand.runInShell(true));

  const cloneExitCode = yield* PlatformCommand.exitCode(cloneCommand);

  if (cloneExitCode !== 0) {
    return yield* Effect.fail(`Failed to clone repository. Exit code: ${cloneExitCode}`);
  }

  const templateSourcePath = path.join(tempDir, templateDir);

  yield* fs.copy(templateSourcePath, targetPath, { overwrite: false });

  return `^${bedrockPackageJson.version}`;
});

const cleanupDrizzleDirectory = Effect.fn(function* (targetPath: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;

  const drizzlePath = path.join(targetPath, 'packages/repo/drizzle');
  const drizzleExists = yield* fs.exists(drizzlePath);

  if (!drizzleExists) {
    return;
  }

  yield* Effect.log(`Cleaning up drizzle directory, keeping only drizzle.config.ts...`);

  // List all entries in the drizzle directory
  const entries = yield* fs.readDirectory(drizzlePath);

  // Delete all entries except drizzle.config.ts
  for (const entryName of entries) {
    if (entryName !== 'drizzle.config.ts') {
      const entryPath = path.join(drizzlePath, entryName);
      yield* fs.remove(entryPath, { recursive: true });
    }
  }
});

const findReplace = Effect.fn(function* (
  targetPath: string,
  searchText: string,
  replaceText: string,
) {
  const path = yield* Path.Path;
  yield* Effect.log(`Replacing '${searchText}' with '${replaceText}' in project files...`);

  // Resolve to absolute path
  const currentDir = yield* Effect.sync(() => process.cwd());
  const absoluteTargetPath = path.isAbsolute(targetPath)
    ? targetPath
    : path.join(currentDir, targetPath);

  // Use replace-in-file to replace all occurrences
  const results = yield* Effect.promise(() =>
    replaceInFile({
      files: `${absoluteTargetPath}/**/*`,
      from: new RegExp(searchText, 'g'),
      to: replaceText,
    }),
  );

  yield* Effect.log(`Replaced in ${results.length} file(s)`);
});

const TEMPLATES = {
  monorepo: { dir: 'templates/monorepo', prefix: 'template-monorepo' },
  'react-app': { dir: 'templates/react-app', prefix: 'template-react-app' },
} as const;

type TemplateName = keyof typeof TEMPLATES;

const createCommand = Command.make(
  'create',
  {
    name: Args.text({ name: 'name' }).pipe(Args.withDescription('Project directory name')),
    template: Options.choice('template', Object.keys(TEMPLATES) as TemplateName[])
      .pipe(Options.withDescription(`Template to use: ${Object.keys(TEMPLATES).join(', ')}`))
      .pipe(Options.withDefault('monorepo')),
    branch: Options.text('branch')
      .pipe(Options.withDescription('Git branch or tag to use instead of the default version'))
      .pipe(Options.optional),
    bedrockPath: Options.text('bedrock-path')
      .pipe(
        Options.withDescription(
          'Path to local bedrock repository (uses local path instead of git clone)',
        ),
      )
      .pipe(Options.optional),
  },
  ({ name, template, branch, bedrockPath }) =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;

      const { dir: templateDir } = TEMPLATES[template];
      const projectName = name;
      const targetPath = path.join('.', projectName);
      const branchOrTag = Option.getOrElse(
        branch,
        () => `${starterPackageJson.name}@${starterPackageJson.version}`,
      );

      // Check if target directory already exists
      const targetExists = yield* fs.exists(targetPath);
      if (targetExists) {
        return yield* Effect.fail(
          `Directory "${projectName}" already exists. Please choose a different project name or remove the existing directory.`,
        );
      }

      yield* Effect.log(`Using bedrock-starter version: ${starterPackageJson.version}`);
      yield* Effect.log(`Initializing new project: ${projectName} (template: ${template})`);

      // Copy the template directory to the target location, with different
      // strategies depending on whether the source is remote (git) or local.
      const bedrockPackageReference = Option.isSome(bedrockPath)
        ? yield* copyFromLocal(bedrockPath.value, targetPath, templateDir)
        : yield* copyFromRemote(branchOrTag, projectName, targetPath, templateDir);

      // Clean up drizzle directory, keeping only drizzle.config.ts
      // These files are useful for template development, but actual projects
      // will benefit from starting clean.
      yield* cleanupDrizzleDirectory(targetPath);

      // Replace all occurrences of template-monorepo with the project name
      yield* findReplace(targetPath, 'template-monorepo', projectName);

      // Replace all occurrences of workspace:^ with catalog: for the bedrock package
      yield* findReplace(
        targetPath,
        '"@opengov/bedrock": "workspace:\\^"',
        '"@opengov/bedrock": "catalog:"',
      );

      // Rename .oxlintrc.template.json to .oxlintrc.json
      yield* fs.rename(
        path.join(targetPath, '.oxlintrc.template.json'),
        path.join(targetPath, '.oxlintrc.json'),
      );

      // Update @opengov/bedrock reference in package.json (monorepo template only)
      if (template === 'monorepo') {
        const packageJsonPath = path.join(targetPath, 'package.json');
        yield* fs.readFileString(packageJsonPath).pipe(
          Effect.andThen(
            String.replace(
              '"@opengov/bedrock": "workspace:*"',
              `"@opengov/bedrock": "${bedrockPackageReference}"`,
            ),
          ),
          Effect.andThen((updatedPackageJson) =>
            fs.writeFileString(packageJsonPath, updatedPackageJson),
          ),
        );
      }

      yield* Effect.log(`✅ Project initialized successfully at ${targetPath}`);
    }),
);

const program = Command.run(createCommand, {
  name: 'create',
  version: bedrockPackageJson.version,
  summary: Span.text('Initialize a new Bedrock monorepo project'),
})(process.argv);

program.pipe(Effect.scoped, Effect.provide(NodeContext.layer), NodeRuntime.runMain);
