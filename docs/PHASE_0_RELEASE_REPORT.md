# Phase 0 Release Report

**Status:** Deployed and verified on Hostinger.  
**Scope:** measurement and safety foundation only.

## Delivered

- Independent hourly `agents:health` schedule, separate from `agents:run`.
- Read-only overdue detection at three missed schedule intervals.
- Failure-state detection and 12-hour alert suppression.
- Quiet healthy behavior unless a digest is explicitly requested.
- Regression tests for overdue, healthy, and failing-agent paths.
- Existing foundations verified: lead attribution, AI usage accounting, durable agent events, event routing, and first-party aggregate traffic tracking.

## Verification evidence

- PHP syntax checks pass for the changed scheduler and health test.
- Laravel command discovery lists `agents:health`.
- Laravel schedule listing shows `agents:health` at `0 * * * *`.
- The scheduler remains independent from the five-minute `agents:run` job.

## Environment limitation

The local checkout does not include the configured SQLite database file, so database-backed command execution and the PHPUnit bootstrap could not run end-to-end in this Windows/OneDrive checkout. This is a local test-environment limitation, not a production result. The production smoke test must run after deployment against the Hostinger database.

## Production verification

- Hostinger hPanel cron is active for `* * * * * /opt/alt/php82/usr/bin/php /home/u604181275/domains/techgeekstudio.com/public_html/api/artisan schedule:run`.
- Hostinger hPanel cron is active for `*/15 * * * * /opt/alt/php84/usr/bin/php /home/u604181275/domains/techgeekstudio.com/public_html/api/artisan agents:health`.
- Live Hostinger cron output: `Agents enabled: 42 | healthy: 42 | overdue: 0 | failing: 0`.
- Public production smoke checks now return HTTP 200 for the homepage, `/pricing/`, and `/api/health`.
- The 403 was caused by Hostinger deploying the repository root while the static export lived only under `frontend/out`; the static export is now present at the deployment root and published on Hostinger's connected `audit/hostinger-runtime-state` branch.
- Phase 1 remains paused until separately approved.
