# @opengov/bedrock-starter

Command line tool to create new projects based on
[`@opengov/bedrock`](https://www.npmjs.com/package/@opengov/bedrock).

## Usage

1. `bunx @opengov/bedrock-starter <your-project-name>`
2. `cd <your-project-name>`
3. Follow instructions in `README.md`

## Local Development

To test the starter with local changes to bedrock or templates:

```bash
# From the bedrock repository root
bun run build
bun run starter:local <your-project-name> --bedrock-path .
```

This uses your local `templates/monorepo/` and `@opengov/bedrock` instead of the published versions.
