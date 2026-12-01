#!/bin/bash
# Daily social post — entry point for the Hostinger hPanel cron.
#
# Runs on the host itself, which fires at the minute you set it. GitHub's
# scheduler is best-effort and was landing this job 1-3 HOURS after the 11:00
# IST target, which is why posting moved here.
#
# Server mode differences (see publish.js / history.js):
#   - the image is copied straight into public_html/social — no SFTP hop, which
#     is the step that broke the job on 5 Aug;
#   - history.json is read/written on disk — this host has no python3, so the
#     paramiko helpers can't run here.
#
# hPanel cron command (11:00 IST daily):
#   /home/u604181275/social-autopilot/run-on-server.sh >> /home/u604181275/social-autopilot/cron.log 2>&1

set -uo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NODE="/opt/alt/alt-nodejs22/root/usr/bin/node"

# Log to our OWN file rather than trusting the cron entry's redirect.
# cron.log sat at 0 bytes from 8 Aug while the job demonstrably kept running
# and publishing — the hPanel command's ">>" was not capturing anything, so the
# one job that posts publicly was completely unobservable.
#
# Plain append, NOT `tee` via process substitution: this host has no /dev/fd,
# so `exec > >(tee -a ...)` dies with "/dev/fd/63: No such file or directory"
# and logs nothing at all — which is exactly the failure being fixed.
LOG="$APP_DIR/cron.log"
exec >> "$LOG" 2>&1

# Secrets live outside the app dir so a redeploy can never clobber them.
ENV_FILE="$HOME/.techgeekstudio-social.env"
if [ -f "$ENV_FILE" ]; then
  set -a
  # shellcheck disable=SC1090
  . "$ENV_FILE"
  set +a
else
  echo "[$(date -u +%FT%TZ)] FATAL: $ENV_FILE not found" >&2
  exit 1
fi

# Server mode: write the creative into the web root and record history there.
export LOCAL_SOCIAL_DIR="${LOCAL_SOCIAL_DIR:-$HOME/domains/techgeekstudio.com/public_html/social}"
export PUBLIC_SOCIAL_BASE="${PUBLIC_SOCIAL_BASE:-https://techgeekstudio.com/social}"
# Approved Facebook Reel rollout. Keep an explicit private-env opt-out intact.
export FACEBOOK_REELS_ENABLED="${FACEBOOK_REELS_ENABLED:-1}"

echo "[$(date -u +%FT%TZ)] starting daily social post"
cd "$APP_DIR" || exit 1

# Preflight: this script does not install anything, so a dependency added in the
# repo but never pushed here fails mid-run with a bare "Cannot find module".
# That is exactly how the renderer's opentype.js could have silently killed a
# day's post. Try to self-heal once, then fail loudly rather than quietly.
if ! "$NODE" -e "require('sharp');require('opentype.js');require('ffmpeg-static')" >/dev/null 2>&1; then
  echo "[$(date -u +%FT%TZ)] deps missing — running npm install"
  PATH="$(dirname "$NODE"):$PATH" "$(dirname "$NODE")/npm" install --omit=dev --no-audit --no-fund 2>&1 | tail -3
  if ! "$NODE" -e "require('sharp');require('opentype.js');require('ffmpeg-static')" >/dev/null 2>&1; then
    echo "[$(date -u +%FT%TZ)] FATAL: dependencies still unresolved — run deploy_social.py" >&2
    exit 1
  fi
fi

"$NODE" index.js
STATUS=$?
echo "[$(date -u +%FT%TZ)] finished with exit code $STATUS"

# Keep the log from growing without bound. Truncate in place rather than
# mv-ing: the tee above still holds this file open, and replacing the inode
# would send every later line to a deleted file.
if [ -f "$LOG" ] && [ "$(wc -c < "$LOG")" -gt 1000000 ]; then
  tail -c 300000 "$LOG" > "$LOG.tmp" && cat "$LOG.tmp" > "$LOG" && rm -f "$LOG.tmp"
fi

exit $STATUS

