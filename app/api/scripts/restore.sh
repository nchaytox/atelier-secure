#!/usr/bin/env bash
set -euo pipefail

if [[ -z "${SUPABASE_DB_URL:-}" ]]; then
  echo "SUPABASE_DB_URL must be set" >&2
  exit 1
fi

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <backup_file>" >&2
  exit 1
fi

pg_restore "$1" \
  --clean \
  --no-owner \
  --no-privileges \
  --dbname="$SUPABASE_DB_URL"

echo "Restore completed from $1"
