#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PG_ROOT="$HOME/.local/share/words-coach-pg"
PG_VENV="$PG_ROOT/venv"
PGDATA="$PG_ROOT/data"
PGSOCK="$PG_ROOT/run"

# 1. Configure ~/.bashrc idempotently for non-interactive and interactive shells.
touch ~/.bashrc
sed -i '/case \$- in/,/esac/d' ~/.bashrc 2>/dev/null || true
PATH_EXPORT="export PATH=\"/opt/antigravity/bin:$REPO_DIR/backend/venv/bin:\$PATH\""
grep -qxF "$PATH_EXPORT" ~/.bashrc || echo "$PATH_EXPORT" >> ~/.bashrc
grep -qxF 'export DJANGO_SETTINGS_MODULE=config.settings.local' ~/.bashrc || \
  echo 'export DJANGO_SETTINGS_MODULE=config.settings.local' >> ~/.bashrc

# 2. Locate Python 3.10 (required by legacy Django 4.1 / gevent / numpy pins).
PY310=""
for candidate in $(ls -d /opt/pyenv/versions/3.10*/bin/python3.10 2>/dev/null | sort -V || true); do
  if [ -x "$candidate" ]; then
    PY310="$candidate"
  fi
done
if [ -z "$PY310" ] && command -v python3.10 >/dev/null 2>&1; then
  PY310="$(command -v python3.10)"
fi
if [ -z "$PY310" ] && command -v uv >/dev/null 2>&1; then
  PY310="$(uv python find 3.10 2>/dev/null || true)"
fi
if [ -z "$PY310" ] || [ ! -x "$PY310" ]; then
  echo "Error: Python 3.10 is required to set up words-coach-app backend." >&2
  exit 1
fi

# 3. Create/verify backend virtualenv (named venv so .flake8 and .gitignore exclude it).
need_venv=0
if [ ! -x "$REPO_DIR/backend/venv/bin/python" ]; then
  need_venv=1
elif ! "$REPO_DIR/backend/venv/bin/python" -c 'import sys; raise SystemExit(0 if sys.version_info[:2] == (3, 10) else 1)'; then
  need_venv=1
fi
if [ "$need_venv" -eq 1 ]; then
  rm -rf "$REPO_DIR/backend/venv"
  "$PY310" -m venv "$REPO_DIR/backend/venv"
fi
"$REPO_DIR/backend/venv/bin/pip" install -q --no-input -r "$REPO_DIR/backend/requirements/local.txt"

# 4. Create local dev env files if missing (never overwrite existing values).
if [ ! -f "$REPO_DIR/backend/.env" ]; then
  cat > "$REPO_DIR/backend/.env" <<'EOF'
SECRET_KEY=local-dev-only-insecure-secret-key
DEBUG=True
DATABASE_NAME=postgres
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
DATABASE_HOST=127.0.0.1
DEEPL_AUTH_KEY=
EOF
fi
if [ ! -f "$REPO_DIR/frontend/.env.development" ]; then
  cp "$REPO_DIR/frontend/.env.development.example" "$REPO_DIR/frontend/.env.development"
fi

# 5. Install frontend dependencies idempotently using a lockfile SHA-256 stamp.
LOCKFILE="$REPO_DIR/frontend/package-lock.json"
STAMP="$REPO_DIR/frontend/node_modules/.package-lock.sha256"
if command -v sha256sum >/dev/null 2>&1; then
  LOCK_HASH="$(sha256sum "$LOCKFILE" | awk '{print $1}')"
else
  LOCK_HASH="$(shasum -a 256 "$LOCKFILE" | awk '{print $1}')"
fi
if [ ! -d "$REPO_DIR/frontend/node_modules" ] || [ ! -f "$STAMP" ] || [ "$(cat "$STAMP")" != "$LOCK_HASH" ]; then
  (cd "$REPO_DIR/frontend" && npm ci --no-audit --no-fund)
  printf '%s\n' "$LOCK_HASH" > "$STAMP"
fi

# 6. Install rootless PostgreSQL 16.2 via pgserver (PyPI) in a dedicated helper venv.
mkdir -p "$PG_ROOT" "$PGSOCK"
if [ ! -x "$PG_VENV/bin/python" ]; then
  "$PY310" -m venv "$PG_VENV"
fi
if ! "$PG_VENV/bin/python" -c "import pgserver._commands" >/dev/null 2>&1; then
  "$PG_VENV/bin/pip" install -q --no-input pgserver==0.1.4
fi
PGBIN="$("$PG_VENV/bin/python" -c "import pgserver._commands as c; print(c.POSTGRES_BIN_PATH)")"
PG_PATH_EXPORT="export PATH=\"\$PATH:$PGBIN\""
grep -qxF "$PG_PATH_EXPORT" ~/.bashrc || echo "$PG_PATH_EXPORT" >> ~/.bashrc

# Start managed PostgreSQL only if nothing is already accepting TCP on 127.0.0.1:5432.
if ! "$REPO_DIR/backend/venv/bin/python" -c "import socket; s=socket.create_connection(('127.0.0.1', 5432), 1); s.close()" >/dev/null 2>&1; then
  if [ ! -f "$PGDATA/PG_VERSION" ]; then
    "$PGBIN/initdb" -D "$PGDATA" -U postgres --auth=trust --encoding=UTF8 --no-locale >/dev/null
  fi
  "$PGBIN/pg_ctl" -D "$PGDATA" -l "$PG_ROOT/postgres.log" -o "-h 127.0.0.1 -p 5432 -k $PGSOCK" start </dev/null >/dev/null 2>&1
  READY=0
  for _ in $(seq 1 30); do
    if "$PGBIN/pg_isready" -h 127.0.0.1 -p 5432 -U postgres >/dev/null 2>&1; then
      READY=1
      break
    fi
    sleep 1
  done
  if [ "$READY" -ne 1 ]; then
    echo "Error: PostgreSQL did not become ready on 127.0.0.1:5432." >&2
    exit 1
  fi
  "$PGBIN/psql" -h 127.0.0.1 -p 5432 -U postgres -d postgres \
    -c "ALTER USER postgres WITH PASSWORD 'postgres';" >/dev/null
fi

# 7. Verify database readiness and apply committed migrations.
(
  cd "$REPO_DIR/backend"
  DJANGO_SETTINGS_MODULE=config.settings.local ./venv/bin/python manage.py wait_for_db
  DJANGO_SETTINGS_MODULE=config.settings.local ./venv/bin/python manage.py migrate --noinput
)
echo "words-coach-app environment setup complete."
