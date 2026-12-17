#!/usr/bin/env bash
# Run in the application directory on the VPS.
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
mkdir -p .build
exec 9>.deploy.lock
flock -n 9
test -s .env && grep -q '^PAYLOAD_SECRET=.' .env
test -d data/media
test -s data/payload.db
trap 'rm -f .build/snapshot.db' EXIT
python3 - <<'PY'
import sqlite3
src = sqlite3.connect("file:data/payload.db?mode=ro", uri=True)
dst = sqlite3.connect(".build/snapshot.db")
src.backup(dst)
if dst.execute("PRAGMA quick_check").fetchall() != [('ok',)]:
    raise SystemExit("SQLite check failed")
if not dst.execute("SELECT COUNT(*) FROM users").fetchone()[0]:
    raise SystemExit("Create an administrator before publishing")
dst.close()
PY
export RELEASE=local
# Pin the running image before BuildKit replaces the local tag.
old=$(docker compose ps -q site)
if [[ -n "$old" ]]; then
  docker tag "$(docker inspect -f '{{.Image}}' "$old")" ligninsorbent-payload:previous
fi
docker compose build site
if docker compose up -d --no-build --wait --wait-timeout 150 site &&
    curl -fsS http://127.0.0.1:18082/ >/dev/null &&
    curl -fsS http://127.0.0.1:18082/policy >/dev/null; then
  docker compose ps site
else
  docker compose logs --tail 30 site
  if [[ -n "$old" ]]; then
    RELEASE=previous docker compose up -d --no-build --wait site
  fi
  exit 1
fi
