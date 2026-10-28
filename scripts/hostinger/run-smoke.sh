#!/usr/bin/env bash
# Hostinger cron entrypoint. Does not install cron, deploy code, or read app secrets.
set -euo pipefail
umask 077
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/../.." && pwd -P)"
NODE_BIN="${TGS_NODE_BIN:-node}"

for tool in flock timeout; do
  command -v "$tool" >/dev/null || { echo "FAIL missing $tool" >&2; exit 2; }
done
command -v "$NODE_BIN" >/dev/null || { echo "FAIL Node unavailable" >&2; exit 2; }
"$NODE_BIN" -e 'if (Number(process.versions.node.split(".")[0]) < 22) process.exit(1)' ||
  { echo "FAIL Node 22+ required" >&2; exit 2; }

# Must be a dedicated existing private directory OUTSIDE the website document root.
: "${TGS_MONITOR_STATE_DIR:?Set TGS_MONITOR_STATE_DIR to an existing private directory}"
[[ -d "$TGS_MONITOR_STATE_DIR" && ! -L "$TGS_MONITOR_STATE_DIR" ]] ||
  { echo "FAIL invalid state directory" >&2; exit 2; }
STATE_DIR="$(cd -- "$TGS_MONITOR_STATE_DIR" && pwd -P)"
case "$STATE_DIR/" in
  /|*/public_html/*) echo "FAIL state directory must be private and outside public_html" >&2; exit 2 ;;
esac
[[ "$(stat -c '%a' -- "$STATE_DIR")" == 700 && -O "$STATE_DIR" ]] ||
  { echo "FAIL state directory must be owned by this user with mode 700" >&2; exit 2; }

set +e
flock --nonblock --conflict-exit-code 75 "$STATE_DIR/production-smoke.lock" \
  timeout --kill-after=5s 60s "$NODE_BIN" "$REPO_ROOT/frontend/scripts/production-smoke.mjs"
status=$?
set -e
case "$status" in
  0) exit 0 ;;
  75) echo "SKIP another smoke check is running"; exit 0 ;;
  *) echo "FAIL Hostinger smoke check exited $status" >&2; exit "$status" ;;
esac
