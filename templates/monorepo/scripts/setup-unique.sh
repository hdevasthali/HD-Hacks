#!/bin/bash

###############################################################################
# SCRIPT: setup-unique.sh
# USE-CASE: Parallel Agent/Developer Environments
# 
# DESCRIPTION:
# When working in multiple Git Worktrees simultaneously, environment variables 
# (like DB_DATABASE and API_PORT) can collide if they all point to the same 
# local database or use the same port.
# 
# This script automates the isolation of each worktree by:
# 1. Ensuring a .env exists (copying from parent worktree or example if missing).
# 2. Extracting a unique ID from the current Git branch or directory name.
# 3. Sanitizing that ID and injecting it as the unique DB_DATABASE name.
# 4. Finding the first available port starting from 3003 and setting API_PORT.
#
# This allows multiple agents to run migrations, tests, and API servers in 
# parallel without interfering with each other's data or ports.
###############################################################################

# 1. Try to find a source .env
if [ ! -f .env ]; then
  if [ -f ../.env ]; then
    echo "No .env found. Copying from parent directory..."
    cp ../.env .env
  elif [ -f .env.example ]; then
    echo "No .env or parent .env found. Using .env.example just to get you started, but you'll need to edit it."
    cp .env.example .env
  else
    echo "Error: Could not find .env, ../.env, or .env.example"
    exit 1
  fi
fi

# 2. Identify the worktree (Branch name is best, folder name is fallback)
# 'git rev-parse --abbrev-ref HEAD' gives us the branch name even in worktrees
IDENTIFIER=$(git rev-parse --abbrev-ref HEAD 2>/dev/null)
if [ "$IDENTIFIER" == "HEAD" ] || [ -z "$IDENTIFIER" ]; then
  IDENTIFIER=$(basename "$PWD")
fi

# 3. Sanitize for SQL (lowercase, underscores instead of dashes/slashes)
DB_NAME=$(echo "$IDENTIFIER" | sed 's/[^a-zA-Z0-9]/_/g' | tr '[:upper:]' '[:lower:]')

# 4. Update or Append the DB_DATABASE variable
# We use a temp file to ensure 'sed' works identically on macOS and Linux
if grep -q "^DB_DATABASE=" .env; then
  sed "s|^DB_DATABASE=.*|DB_DATABASE=$DB_NAME|" .env > .env.tmp && mv .env.tmp .env
else
  echo "" >> .env
  echo "DB_DATABASE=$DB_NAME" >> .env
fi

# 5. Find first open port above 3003 for API server
# Using 'nc' (netcat) to check if port is in use - cheap and portable
PORT=3003
while nc -z localhost "$PORT" 2>/dev/null; do
  PORT=$((PORT + 1))
done

# Update or Append the API_PORT variable
if grep -q "^API_PORT=" .env; then
  sed "s|^API_PORT=.*|API_PORT=$PORT|" .env > .env.tmp && mv .env.tmp .env
else
  echo "" >> .env
  echo "API_PORT=$PORT" >> .env
fi

# 6. Set OTEL_SERVICE_NAME with example-api- prefix
OTEL_SERVICE_NAME="example-api-$IDENTIFIER"

# Update or Append the OTEL_SERVICE_NAME variable
if grep -q "^OTEL_SERVICE_NAME=" .env; then
  sed "s|^OTEL_SERVICE_NAME=.*|OTEL_SERVICE_NAME=$OTEL_SERVICE_NAME|" .env > .env.tmp && mv .env.tmp .env
else
  echo "" >> .env
  echo "OTEL_SERVICE_NAME=$OTEL_SERVICE_NAME" >> .env
fi

echo "✅ Environment initialized for worktree."
echo "   Database Name: $DB_NAME"
echo "   API Port: $PORT"
echo "   OTEL Service Name: $OTEL_SERVICE_NAME"