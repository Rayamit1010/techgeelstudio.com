# GitHub failure recovery on 28 November 2026

The Gmail review covered 28 November IST (27 November 18:30 UTC through 28 November 18:30 UTC), as available at review. Eleven GitHub messages matched: seven failed-run alerts and four review/status notices. No mail was sent, deleted or archived.

## Verified findings

| Workflow | Evidence | Result |
|---|---|---|
| Universal Lead CRM checks | Four alert messages on old commits 6c63a12, 0cdcc7e and a027455 | Historical runner failures before the CRM migration. Current main 6657010a7d357b4f7633add6d5187cc1e72611da has successful Azure check/run 18. |
| Production Smoke Monitor | GitHub run 46077536103 | Job never started: account payment/spending-limit restriction. This is not a failed website assertion. |
| Daily Blog Publish | GitHub run 46061794526 | Same account restriction; build and deployment did not start. No newly published frontend proven. |
| LinkedIn pilot liveness | GitHub run 46069916221 | Same account restriction; health script did not execute. |
| CodeRabbit/Codex notices | Draft-review, review-processing and review-running notifications | Status messages, not failed CI jobs. No paid review plan was enabled. |

Live read-only checks during this review passed all four website endpoints and both LinkedIn web/API endpoints. This proves HTTP liveness only, not authenticated workflows, publishing or deployment.

## Changes prepared

- production-smoke.mjs now enforces actual request/body deadlines, parses health JSON structurally and retries transient/network failures once. Nine focused tests pass locally, including a stalled-request abort. HTTP 404, redirects, malformed health JSON and persistent failures remain failures.
- ci-portable.sh includes the new smoke regression tests.
- Existing Azure CI replaces deprecated NodeTool@0 with UseNode@1. Full hosted validation on this revision remains pending.
- azure-production-monitor.yml preserves the existing 15-minute read-only cadence. Create a separate Azure definition for this file; manual-run and verify failure notifications before cutover.
- azure-blog-build.yml is a manual build-only recovery candidate. It verifies an exact reviewed commit, runs content tests, builds the static site and checks for at least twenty real blog pages before publishing an artifact. It contains no upload or deployment step and must not be called a successful blog publication.

## Activation and release blockers

The Azure browser session currently requires Microsoft sign-in. No new monitor definition or schedule was activated. Keep the existing GitHub schedules until their replacement is tested; removing them before cutover would hide monitoring/publishing gaps. GitHub billing must be resolved by the account owner if its runners are to execute again; no payment/spending change was made.

For blog publication, configure an approved secure Hostinger deployment connection on the replacement provider. Do not copy secrets through chat or commit them. Preserve the existing deploy_ci.py matching-backend/schema check, release lock, backups, upload validation and rollback. Confirm SSH host identity and frontend public-configuration parity before publishing. A built artifact is not a deployment.

Free Azure private capacity is shared across the organization: one concurrent hosted job, 1,800 minutes/month and 60 minutes/job after activation. A 15-minute monitor alone produces 2,880 runs in a 30-day month; the entire monthly allowance permits only 37.5 seconds per run before other CI/publishing usage. Measure actual agent usage and approve capacity/cadence before activating schedules. No paid capacity was purchased, and the monitor cadence was not silently reduced.

## Cutover and rollback

1. Sign in to the existing Rayamit1010 / TechGeekStudio Azure project.
2. Manually validate the exact branch/SHA with the existing website CI definition, then run the new monitor and build-only definitions. Verify both success and failure reporting.
3. Review free-minute usage. After the read-only monitor is active and proven, change the corresponding GitHub monitor to manual recovery. Keep blog publishing on hold until the secure deployment path is independently tested.
4. Merge only reviewed, tested CI changes. This branch has no production content upload.
5. Roll back by disabling the replacement definition and restoring the previous tested script/config. Preserve logs and existing deployments; do not delete failed runs or fabricate green statuses.

Current outcome: CRM CI remains resolved. Website and LinkedIn public liveness passed. The smoke-checker code fix is locally tested. Azure activation and end-to-end blog publication remain blocked; no permanent all-green claim is made.

