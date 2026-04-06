# @opengov/bedrock

Baseline libraries for OpenGov projects, based on the BED (Bun + Effect +
Drizzle) stack.

**Note**: this is a very early release. Expect breaking changes.
That said, we will work together with teams using
it to make sure we are working on the right things, unblocking them, and will
contribute directly to their projects to assist with upgrades and adopting new
patterns—time permitting.

## Observability

- Run Grafana with
  `docker run -p 3000:3000 -p 4317:4317 -p 4318:4318 --rm -it docker.io/grafana/otel-lgtm`
- Run the example API project with a `OTEL_SERVICE_NAME` env var (which you
  could set in your `.env` file):
  `OTEL_SERVICE_NAME=example-api bun run example:dev`
- For devtools, install the
  [Effect DevTools extension for vscode](https://marketplace.visualstudio.com/items?itemName=effectful-tech.effect-vscode),
  and pass DEVTOOLS_ENABLED=true as an env var
