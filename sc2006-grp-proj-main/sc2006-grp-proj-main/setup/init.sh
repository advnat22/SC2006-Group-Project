#!/bin/bash
set -e

POSTGRES_DB=${POSTGRES_DB:-keycloak}
POSTGRES_USER=${POSTGRES_USER:-postgres}
SCHOOL_DB="schoolsearch"

db_exists() {
  psql -U "$POSTGRES_USER" -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='$1'" | grep -q 1
}

echo "=== Database initialization script running ==="

if db_exists "$POSTGRES_DB"; then
  echo "Database '$POSTGRES_DB' already exists."
else
  echo "Creating database '$POSTGRES_DB'..."
  psql -U "$POSTGRES_USER" -d postgres <<-EOSQL
CREATE DATABASE ${POSTGRES_DB};
GRANT ALL PRIVILEGES ON DATABASE ${POSTGRES_DB} TO ${POSTGRES_USER};
EOSQL
fi

echo "Configuring schema for '$POSTGRES_DB'..."
psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" <<-EOSQL
GRANT ALL ON SCHEMA public TO ${POSTGRES_USER};
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO ${POSTGRES_USER};
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO ${POSTGRES_USER};
EOSQL

if db_exists "$SCHOOL_DB"; then
  echo "Database '$SCHOOL_DB' already exists."
else
  echo "Creating database '$SCHOOL_DB'..."
  psql -U "$POSTGRES_USER" -d postgres <<-EOSQL
CREATE DATABASE ${SCHOOL_DB};
GRANT ALL PRIVILEGES ON DATABASE ${SCHOOL_DB} TO ${POSTGRES_USER};
EOSQL
fi

echo "Configuring schema for '$SCHOOL_DB'..."
psql -U "$POSTGRES_USER" -d "$SCHOOL_DB" <<-EOSQL
GRANT ALL ON SCHEMA public TO ${POSTGRES_USER};
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO ${POSTGRES_USER};
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO ${POSTGRES_USER};
EOSQL

echo "=== Initialization completed ==="
