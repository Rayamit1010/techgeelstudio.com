#!/usr/bin/env bash
# Read-only inventory: no environment contents, credentials, cron edits or deployments.
set -u
missing=0
check() {
  if command -v "$1" >/dev/null 2>&1; then
    printf 'AVAILABLE %s\n' "$1"
  else
    printf 'MISSING %s\n' "$1"
    missing=1
  fi
}
for tool in git bash curl flock timeout stat; do check "$tool"; done
NODE_BIN="${TGS_NODE_BIN:-node}"
PHP_BIN="${TGS_PHP_BIN:-php}"
COMPOSER_BIN="${TGS_COMPOSER_BIN:-composer}"
if command -v "$NODE_BIN" >/dev/null 2>&1; then
  "$NODE_BIN" -e 'console.log("Node major: " + process.versions.node.split(".")[0]); if (Number(process.versions.node.split(".")[0]) < 22) process.exit(1)' || missing=1
else
  echo 'MISSING Node runtime (set TGS_NODE_BIN if needed)'; missing=1
fi
if command -v "$PHP_BIN" >/dev/null 2>&1; then
  "$PHP_BIN" -r 'echo "PHP version: ", PHP_VERSION, PHP_EOL; exit(version_compare(PHP_VERSION, "8.4", "<") ? 1 : 0);' || missing=1
  "$PHP_BIN" -r '$missing=false; foreach (["pdo","mbstring","xml","curl"] as $ext) { $ok=extension_loaded($ext); echo ($ok ? "AVAILABLE " : "MISSING "), "PHP ", $ext, PHP_EOL; $missing=$missing || !$ok; } exit($missing ? 1 : 0);' || missing=1
else
  echo 'MISSING PHP CLI (set TGS_PHP_BIN if needed)'; missing=1
fi
if command -v "$COMPOSER_BIN" >/dev/null 2>&1; then
  echo 'AVAILABLE Composer command'
else
  echo 'MISSING Composer command'; missing=1
fi
echo 'Still requires account review: cron support/limits, Git access, staging, backups, resource budget and notification delivery.'
echo 'This inventory does not certify deployment readiness or authorize production changes.'
exit "$missing"
