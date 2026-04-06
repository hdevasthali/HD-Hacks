# Build stage - builds inside the container
FROM oven/bun:1.3.10 AS builder

WORKDIR /app

# Stage 1: Copy files needed for turbo prune to analyze dependency graph
# Turbo prune needs package.json files and workspace structure to determine
# dependencies This layer maximizes cache hits - only invalidates when
# dependency structure changes
COPY package.json bun.lock turbo.json tsconfig*.json ./
COPY apps/ ./apps/
COPY packages/ ./packages/

# Prune monorepo to only include dependencies needed for this app
# This creates a pruned structure optimized for Docker layer caching:
# - out/json/ contains only package.json files for dependency installation
# - out/full/ contains the complete pruned monorepo with source code
# The --docker flag optimizes the output for Docker builds
RUN bunx turbo prune --scope=@opengov/template-monorepo-api-live --docker

# Stage 2: Install dependencies in the pruned monorepo
# This layer will only rebuild if dependencies change (package.json or bun.lock)
# Separating dependency installation from source code copying improves cache
# efficiency
WORKDIR /app/out/full

# Copy necessary root files that turbo prune might not include
# These are needed for proper TypeScript compilation and workspace resolution
# We're already in the builder stage, so we copy from the parent directory using
# cp
RUN cp /app/tsconfig.base.json ./ 2>/dev/null || true && \
    cp /app/bun.lock ./ && \
    cp /app/tsconfig.json ./ 2>/dev/null || true

# Install all dependencies (including devDependencies) needed for build
# --ignore-scripts speeds up install by skipping optional native builds
# --frozen-lockfile ensures reproducible builds
# Note: We don't use --production here because we need devDependencies like tsc
# for the build
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc \
    bun install \
      --ignore-scripts \
      --frozen-lockfile

# Stage 3: Build the application
# Turbo handles dependency order and can leverage its cache This layer
# invalidates when source code changes, but dependencies are cached above
RUN bunx turbo run build --filter=@opengov/template-monorepo-api-live

# Stage 4: Install production dependencies only
# After building, remove node_modules and reinstall with --production flag.
# This prepares production dependencies for the runtime stage, avoiding
# installation work in the runtime stage. Both installs happen in builder
# stage for better layer caching.
# Note: bun prune --production doesn't exist yet (see bun#3605), so we
# remove and reinstall instead.
RUN rm -rf node_modules && \
    bun install \
      --production \
      --ignore-scripts \
      --frozen-lockfile

# Runtime stage - only includes built artifacts (smaller, more secure image)
FROM oven/bun:1.3.10-slim AS runtime

# Add metadata labels for better container management
LABEL maintainer="OpenGov"
LABEL description="Bedrock example API live service"
LABEL org.opencontainers.image.title="template-monorepo-api-live"

WORKDIR /app

# Copy package.json files and lockfile (needed for runtime dependency resolution)
COPY --from=builder /app/out/full/package.json ./package.json
COPY --from=builder /app/out/full/bun.lock ./bun.lock

# Copy the pruned workspace structure (including built lib/ directories)
# This includes both source files and compiled lib/ directories from the build
COPY --from=builder /app/out/full/packages/ ./packages/
COPY --from=builder /app/out/full/apps/ ./apps/

# Copy the already-installed production node_modules from builder stage
# This avoids a second bun install - we've already pruned to production deps above
COPY --from=builder /app/out/full/node_modules/ ./node_modules/

# Use non-root user for security (bun user comes with the base image)
USER bun

EXPOSE 8080

# Environment variables
ENV FORCE_COLOR=1
ENV API_PORT=8080

WORKDIR /app/apps/api

# Health check
HEALTHCHECK --interval=30s --timeout=30s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8080/health || exit 1

CMD ["bun", "run", "lib/src/main.js"]
