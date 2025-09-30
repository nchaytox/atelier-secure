#!/usr/bin/env bash
set -euo pipefail

if [[ -z "${SUPABASE_DB_URL:-}" ]]; then
  echo "SUPABASE_DB_URL must be set" >&2
  exit 1
fi

OUTPUT_FILE="${1:-backup_$(date +%Y%m%d%H%M%S).sql}"

pg_dump "$SUPABASE_DB_URL" \
  --format=custom \
  --no-owner \
  --no-privileges \
  --file="$OUTPUT_FILE"

echo "Backup written to $OUTPUT_FILE"
