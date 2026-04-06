# Publishing @opengov/bedrock to npm

> **Note:** This repository now uses [Changesets](../../docs/changesets.md) for automated versioning and publishing. The manual process below is documented for reference, but the recommended approach is to use changesets workflow.

## Prerequisites

1. **npm account**: Ensure you're logged into npm with access to the `@opengov` organization:

   ```bash
   npm login
   ```

2. **Build the package**: Make sure the package is built before publishing:
   ```bash
   bun run build
   ```

## How Catalog Dependencies Work

This package uses `catalog:` dependencies (e.g., `"effect": "catalog:"`), which are resolved from the root `package.json`'s `catalog` section.

**Bun automatically resolves and validates `catalog:` dependencies during publish/pack**:

- ✅ Resolves `catalog:` references to actual version numbers (e.g., `"effect": "^3.19.13"`)
- ✅ **Fails with a clear error** if any catalog entry is missing: `"Failed to resolve catalog version for <package>"`
- ✅ The published package will have concrete version numbers
- ✅ Consumers can install it normally with `npm install` or `bun install`
- ✅ No special handling needed for published packages

Important:

- **Do not publish with `npm publish` directly** if your `package.json` contains `catalog:` or `workspace:*`.
- Use **`bun publish`** (or `bun pm pack` + `npm publish <tarball>`) so consumers never see `catalog:` / `workspace:*` in the published `package.json`.

## Publishing Steps

Bun handles catalog resolution automatically:

```bash
bun install
bun run build
cd packages/bedrock
bun publish
```

## Version Management

To publish a new version:

1. Update the version in `packages/bedrock/package.json`:

   ```json
   {
     "version": "0.0.2"
   }
   ```

2. Commit the change:

   ```bash
   git add packages/bedrock/package.json
   git commit -m "chore: bump version to 0.0.2"
   ```

3. Tag the release (optional but recommended):

   ```bash
   git tag -a v0.0.2 -m "Release v0.0.2"
   git push origin v0.0.2
   ```

4. Publish as described above

## Verifying the Published Package

After publishing, verify that catalog dependencies were resolved correctly:

```bash
npm view @opengov/bedrock
```

Or check the package.json in the published package:

```bash
npm view @opengov/bedrock package.json
```

You should see concrete version numbers instead of `catalog:` references.

## Troubleshooting

### "Failed to resolve catalog version" error

- Bun will automatically fail with this error if a `catalog:` dependency doesn't have a corresponding entry in the root `package.json`'s `catalog` section
- Ensure all dependencies using `catalog:` have entries in the root catalog before publishing

### Publishing fails with authentication error

- Run `npm login` to authenticate
- Ensure you have access to the `@opengov` organization on npm

### Catalog dependencies not resolved

- Make sure you're using `bun publish` (not `npm publish` directly)
- Or use `bun pack` followed by `npm publish` on the packed tarball
