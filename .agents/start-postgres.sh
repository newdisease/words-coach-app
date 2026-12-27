#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PG_ROOT="$HOME/.local/share/words-coach-pg"
PG_VENV="$PG_ROOT/venv"
PGDATA="$PG_ROOT/data"
PGSOCK="$PG_ROOT/run"
mkdir -p "$PG_ROOT" "$PGSOCK"

PGBIN="$("$PG_VENV/bin/python" -c "import pgserver._commands as c; print(c.POSTGRES_BIN_PATH)")"

# Stop the background pg_ctl instance if we manage it so this terminal owns the foreground process.
if [ -f "$PGDATA/postmaster.pid" ] && "$PGBIN/pg_ctl" -D "$PGDATA" status >/dev/null 2>&1; then
  "$PGBIN/pg_ctl" -D "$PGDATA" stop -m fast >/dev/null
fi

# If an external PostgreSQL is already accepting TCP connections on 127.0.0.1:5432, leave it running.
if "$REPO_DIR/backend/venv/bin/python" -c "import socket; s=socket.create_connection(('127.0.0.1', 5432), 1); s.close()" >/dev/null 2>&1; then
  echo "External PostgreSQL is already listening on 127.0.0.1:5432."
  exit 0
fi

if [ ! -f "$PGDATA/PG_VERSION" ]; then
  "$PGBIN/initdb" -D "$PGDATA" -U postgres --auth=trust --encoding=UTF8 --no-locale >/dev/null
fi

exec "$PGBIN/postgres" -D "$PGDATA" -h 127.0.0.1 -p 5432 -k "$PGSOCK"
