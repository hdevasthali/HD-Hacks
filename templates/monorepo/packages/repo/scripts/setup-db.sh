#!/bin/sh
set -e

# Set up database on db container initialization.

# The behavior of this script should be kept in sync with the setup-db.ts
# script.

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
  CREATE DATABASE "$DB_DATABASE";
  CREATE USER "$DB_USERNAME" WITH PASSWORD '$DB_PASSWORD';
  GRANT ALL PRIVILEGES ON DATABASE "$DB_DATABASE" TO "$DB_USERNAME";
EOSQL

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$DB_DATABASE" <<-EOSQL
	GRANT ALL ON SCHEMA public TO "$DB_USERNAME";
EOSQL
