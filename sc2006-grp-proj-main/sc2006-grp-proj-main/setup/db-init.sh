#!/bin/bash
set -e

echo "=== Running extra-init.sh ==="

POSTGRES_USER=${POSTGRES_USER:-postgres}
TARGET_DB="schoolsearch"

db_exists() {
  psql -U "$POSTGRES_USER" -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='$1'" | grep -q 1
}

if db_exists "$TARGET_DB"; then
  echo "Database '$TARGET_DB' exists. Running extra SQL..."
else
  echo "Database '$TARGET_DB' does not exist. Creating..."
  psql -U "$POSTGRES_USER" -d postgres <<EOF
CREATE DATABASE $TARGET_DB;
GRANT ALL PRIVILEGES ON DATABASE $TARGET_DB TO $POSTGRES_USER;
EOF
fi

psql -U "$POSTGRES_USER" -d "$TARGET_DB" <<EOF
CREATE TABLE IF NOT EXISTS example_table (
    id SERIAL PRIMARY KEY,
    name TEXT
);
EOF

echo "=== extra-init.sh completed ==="
