# Hostinger workflow migration preparation

Status: reconciled against current main; NOT activated on Hostinger. Fresh CI required.
Date: 28 October 2026. Source baseline: 2c1b98b26cf7f9f3101d95579f3da880fb6f4263.

## What is ready

- A dependency-free public smoke monitor with request/body timeouts, JSON health
  validation, elapsed-time checks and redacted failure output.
- A cron wrapper with a private lock file, overlap protection and a 60-second
  outer deadline. It preserves failure exit codes.
- A read-only runtime inventory for PHP/Composer, Node and system tools.
- Existing retry-aware Node smoke tests plus additional origin validation and nine Python wrapper tests, all offline.
- No change to existing workflow triggers; no production credentials or cron edits.

This is not the completed backend deployment migration. The current shared release deployer remains unchanged. PR #24 requires separate reconciliation.

## Architecture decision pending host inventory

Keep GitHub as source control, but move eligible scheduled work and deployment
execution to Hostinger. Do not install a general-purpose GitHub Actions runner on
the production account: untrusted PR jobs must not inherit production access.

Backend deployment needs a reviewed commit, private checkout/staging area,
dependency verification, isolated tests, backup, migrations, cache refresh and
health checks. Native Git synchronization alone is not proof these hooks execute.
Do not clone the whole monorepo into public_html or overwrite production .env,
uploads or storage. Do not point hPanel auto-deploy at the existing live directory
before its behavior and rollback have been verified.

Frontend builds need the actual plan's supported Node runtime and sufficient
resources. Do not run heavy build/test jobs in production request workers.
If the plan lacks the required isolation/resources, stop and present the actual
options rather than purchasing an upgrade.

## Read-only inventory

After authorized SSH access is available, run from an approved private checkout:

```bash
bash scripts/hostinger/preflight.sh
```

If PHP/Node are installed outside the cron PATH, set TGS_PHP_BIN and TGS_NODE_BIN
to their verified absolute binary paths. TGS_COMPOSER_BIN identifies the Composer
command. The inventory prints capability/version information only; it does not
read .env, list credentials, deploy files or modify cron.

The local workspace inventory is NOT a Hostinger inventory. Confirm on Hostinger:
plan type, shell/cron availability, existing jobs, Node 22+, PHP 8.4+, required
application extensions, database driver, Composer, Git access, disk/memory limits,
private storage, staging, backups and notification delivery.

## Smoke monitor installation gates

1. Confirm techgeekstudio.com account and current hosting layout.
2. Place reviewed scripts in a private checkout OUTSIDE the document root.
3. Create a dedicated private state directory, owned by the cron user, mode 700.
4. Confirm flock, timeout, stat and Node 22+ in the cron environment.
5. Run run-smoke.sh manually using verified absolute paths and the intended state
   directory; inspect actual endpoint results and exit status.
6. Test a deliberately failing check against an isolated fixture, not by damaging
   production; confirm a failure notification reaches the accountable owner.
7. Approve and install a schedule in hPanel. No schedule is installed by this patch.
8. Verify consecutive executions, overlap prevention and failure notification.
9. Only after notification parity and independent availability monitoring are
   verified, retire or adjust the equivalent GitHub scheduled monitor.

Command template (placeholders are NOT confirmed server paths):

```text
TGS_NODE_BIN=<verified-node-binary> TGS_MONITOR_STATE_DIR=<private-state-directory> /bin/bash <private-checkout>/scripts/hostinger/run-smoke.sh
```

Keep the existing 15-minute cadence only if account limits allow. A nonzero cron
exit code does not automatically send email; configure and test a notification
route. The wrapper writes results to stdout/stderr, not an unbounded log file.
If logs are redirected, use private storage and a tested rotation policy.

A same-host cron cannot report an outage when that host itself is down. Maintain
an independent external monitor or tested external dead-man heartbeat before
claiming replacement coverage. Do not disable GitHub alerts simply to hide errors.

## Backend cutover gates

Host access → inspect current deploy configuration and backup → private staging
checkout → Composer platform/dependency verification → isolated tests using a test
database → approved production target/release → serialized deployment → migration/
cache/health validation → release record → disable duplicate old deploy trigger.

Do not run Laravel tests against the production database. Avoid concurrent
Hostinger/GitHub deployments by establishing one deployment owner before cutover.
Database rollback is not assumed safe: assess each migration, preserve backups,
and distinguish code rollback from schema/data restoration.

## Verification commands

```bash
node --test frontend/scripts/production-smoke.test.mjs
python3 -m unittest discover -s tests -p 'test_hostinger_smoke_wrapper.py' -v
bash -n scripts/hostinger/preflight.sh && bash -n scripts/hostinger/run-smoke.sh
```

Remaining blocker: no callable Hostinger hosting/browser session or authorized
server execution is available in this assistant session. No live deploy, workflow
disablement, billing change, Git installation or Hostinger cron creation occurred.
