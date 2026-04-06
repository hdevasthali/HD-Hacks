# Changesets Workflow

This repository uses [changesets](https://github.com/changesets/changesets) to manage versioning and changelogs for packages in the monorepo.

## Quick Reference

```bash
# Create a changeset (when making changes)
bun run changeset:add

# Create an empty changeset (when changes don't require any version bump)
bun run changeset:empty

# Check status
bun run changeset:check

# Version packages (maintainers)
bun run changeset:version

# Publish packages (maintainers)
bun run changeset:publish
```

## Overview

Changesets provides an automated workflow for:

- Tracking changes across packages
- Determining version bumps (major, minor, patch)
- Generating CHANGELOGs
- Publishing packages to npm
- Managing internal dependencies in the monorepo

## For Contributors: Adding a Changeset

When you make changes that should be released, create a changeset:

```bash
bun run changeset:add
```

This will prompt you with:

1. **Which packages changed?** - Select the packages your PR affects
2. **What type of change?** - Select the semver bump type:
   - `major` - Breaking changes (e.g., removing APIs, changing behavior)
   - `minor` - New features (e.g., adding new APIs)
   - `patch` - Bug fixes and internal improvements
3. **Summary** - Write a description of the changes (this becomes the CHANGELOG entry)

This creates a markdown file in `.changeset/` with a random name. **Commit this file with your PR**.

### Example Workflow

```bash
# 1. Make your code changes
# Edit files in packages/bedrock/src/...

# 2. Create a changeset
bun run changeset:add
# Select: @opengov/bedrock
# Select: minor
# Enter: "Add new entity validation middleware"

# 3. Commit the changeset
git add .changeset/*.md
git commit -m "feat: add entity validation middleware"

# 4. Push and create PR
git push origin feature/validation-middleware
```

## For Maintainers: Releasing Packages

The release process is automated via GitHub Actions:

### Automated Release Flow

1. **When PRs with changesets are merged to `main`:**
   - The Release workflow creates/updates a "Version Packages" PR
   - This PR contains:
     - Updated version numbers in `package.json`
     - Updated `CHANGELOG.md` files
     - Consumed changeset files (moved to `.changeset/.archive/`)

2. **When you merge the "Version Packages" PR:**
   - Packages are automatically published to npm
   - Git tags are created for each released version

### Manual Release (if needed)

If GitHub Actions is not available, you can release manually:

```bash
# 1. Build all packages
bun run build

# 2. Version packages (updates package.json and CHANGELOGs)
bun run changeset:version

# 3. Commit the version changes
git add .
git commit -m "chore: version packages"

# 4. Publish to npm (requires NPM_AUTH_TOKEN)
bun run changeset:publish

# 5. Push tags to GitHub
git push --follow-tags
```

## Checking Changeset Status

To check changeset status (locally or in CI):

```bash
bun run changeset:check
```

This compares against `origin/main` and shows which packages have changesets for changes on your branch. Used in CI to ensure PRs include changesets when code changes warrant a release.

To see all changesets across the entire repo with verbose output:

```bash
bunx changeset status --verbose
```

## Configuration

### Root Repository

The root `.changeset/config.json` is configured to:

- Use GitHub changelog integration for better release notes
- Update internal dependencies with patch bumps
- Target the `main` branch as the base branch

**Template Packages:** All template packages in `templates/monorepo/` are marked `"private": true`. Changesets automatically excludes private packages from versioning and publishing. The template packages are included in the workspace for validation (TypeScript, turbo build, tests) but never released.

**When you change template files:** Create a changeset for `@opengov/bedrock-starter` since it's the package that copies those templates to user projects.

**Template Packages:** All template packages in `templates/monorepo/` are marked `"private": true` in their individual `package.json` files. This ensures they're:

- ✅ Included in workspace (for validation)
- ✅ Built with turbo (for type checking)
- ✅ Automatically excluded by changesets (private packages never versioned/published)

**Note:** Template packages use `catalog:` dependencies which may show validation warnings in changeset output. These are harmless - the packages are private and never published.

### Template Monorepo (For Users)

The template **does not** include changesets configuration - users set it up themselves if they want version management:

1. After copying the template to a new project:

```bash
cd my-new-project
bun add -D @changesets/cli @changesets/changelog-github
bunx changeset init
```

2. Edit `.changeset/config.json` to customize:
   - Update the `repo` field to match your repository
   - Configure access level, changelog format, etc.

3. Add GitHub workflow (optional):
   - Copy `.github/workflows/release.yml` from the bedrock repo as a starting point

## Workflow Integration

### GitHub Actions

The repository includes two workflows:

1. **CI Workflow** (`.github/workflows/ci.yml`)
   - Runs on all PRs
   - Checks for changeset status
   - Ensures PRs include changesets when needed

2. **Release Workflow** (`.github/workflows/release.yml`)
   - Runs on pushes to `main`
   - Creates "Version Packages" PR or publishes packages
   - Requires `NPM_AUTH_TOKEN` secret in repository settings (all OG repos should automatically have this secret included)

## Best Practices

### Writing Good Changeset Summaries

Write clear, user-focused descriptions:

```markdown
Good:

- "Add support for custom validation rules in entity schemas"
- "Fix race condition in authorization middleware"
- "Remove deprecated `EntityService.create` method"

Bad:

- "Update code"
- "Fix bug"
- "Changes"
```

### When to Create Changesets

Create a changeset when:

- ✅ Adding new features or APIs to published packages
- ✅ Fixing bugs that affect users
- ✅ Making breaking changes
- ✅ Updating dependencies (if it affects behavior)
- ✅ **Changing template files** - create changeset for `@opengov/bedrock-starter`

Skip changesets for:

- ❌ Internal refactoring (no API changes)
- ❌ Documentation updates
- ❌ Test-only changes
- ❌ Internal tooling or build configuration updates

### Empty Changesets

Sometimes you need to acknowledge changes in a PR without triggering a version bump. This is where **empty changesets** come in.

**Create an empty changeset:**

```bash
bun run changeset:empty
```

**When to use empty changesets:**

- ✅ CI requires a changeset, but your changes don't warrant a release
- ✅ Internal refactoring (no API changes)
- ✅ Documentation updates
- ✅ Internal tooling or build configuration updates
- ✅ Test-only changes

**How it works:**

An empty changeset satisfies the CI check without triggering any version bumps or changelog entries. When the "Version Packages" PR is created, empty changesets are consumed and archived without affecting package versions.

**Example:**

```bash
# You've updated documentation and CI is complaining
bun run changeset:empty
# Follow the prompts

git add .changeset/*.md
git commit -m "docs: update API examples"
```

### Multiple Changesets in One PR

You can create multiple changesets in a single PR if needed:

```bash
bun run changeset:add  # Create first changeset
bun run changeset:add  # Create second changeset
```

They will be combined during the release process.

## Advanced: Linked Packages

If you want multiple packages to always be released together at the same version, use linked packages:

```json
{
  "linked": [["@opengov/bedrock", "@opengov/bedrock-types"]]
}
```

## Troubleshooting

### "No changesets present" error in CI

This means your PR makes changes but doesn't include a changeset. Either:

1. If the changes should trigger a release:
   1. Add a changeset with `bun run changeset:add`
2. Or, if the changes don't need a release
   1. Add an empty changeset with `bun run changeset:empty`
   2. Document why no changeset is needed in the PR description

### Version conflicts

If the "Version Packages" PR has conflicts:

1. Close the PR
2. Manually run `bun run changeset:version` on `main`
3. Resolve conflicts and commit
4. The workflow will create a new PR on the next push

## Additional Resources

- [Changesets Documentation](https://github.com/changesets/changesets)
- [Adding a Changeset](https://github.com/changesets/changesets/blob/main/docs/adding-a-changeset.md)
- [Detailed Explanation](https://github.com/changesets/changesets/blob/main/docs/detailed-explanation.md)
- [Common Questions](https://github.com/changesets/changesets/blob/main/docs/common-questions.md)
