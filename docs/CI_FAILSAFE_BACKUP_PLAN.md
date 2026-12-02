# Independent CI fallback and release safety

## Routing

- GitHub Actions is primary. A failed job with no steps or logs is an infrastructure signal, not proof that the code failed. Check account allocation and billing; do not blindly rerun.
- Azure DevOps is the first backup. Use the existing website CI definition and select the reviewed branch and full SHA in the required reviewedCommit parameter. Each job checks repository identity and a clean, exact checkout before executing the same portable test phases as GitHub. See docs/CI_FAILURE_RECOVERY_2026-11-28.md for historical hosted evidence.
- GitLab is an optional second backup. Import/mirror the same source into an isolated project, ensure exact SHA parity, then use Run pipeline (web UI) with REVIEWED_COMMIT. All three suites are mandatory; no optional or allow-failure job is sufficient. The pipeline has no deployment stage. The project and runner are not yet activated or tested by this change.
- Local/disposable runner is emergency verification only. Never run test setup on the production directory or store production credentials on the runner.

## Release policy

A green result must be tied to the reviewed SHA. A failed or unavailable check is not a pass. GitHub branch protection remains in force until equivalent external checks are explicitly approved and configured. This branch does not change branch protection, billing, production settings, deployment schedules, or publish content.

Azure and GitLab fallback validation are manual to avoid duplicate compute and unbounded spending; no automatic cross-provider trigger is configured. To activate an automated fallback, configure a separately authorized external orchestrator with a single-flight lock, exact SHA checks, provider status evidence and a budget cap; do not depend on a GitHub-hosted job to launch the backup. Do not grant a backup validator production credentials. For each candidate, preserve all three job receipts.

The existing Hostinger release guards require matching backend/schema verification before uploading the frontend. If the backend marker does not match, stop; deploy the verified backend through an approved deployment path first, then re-check the same release. Do not fabricate markers, delete backups, or bypass the lock. An Azure blog build artifact is not a live publication. A production fallback needs a separate secure approved SSH route, host identity verification, exact release and credential safeguards before activation.

## Operating constraints

Use included compute first and check actual provider quotas before each activation. Azure private hosted capacity and GitLab included minutes are limited and shared. Do not enable paid capacity or mirror private source without authorization. Do not run all providers in parallel merely to obtain a green badge. A GitHub repository outage, provider outage, production SSH failure, or exhausted quotas at all providers remain possible.

## Validation and rollback

Run source-guard tests with python3 -m unittest discover -s tests_deploy -p test_ci_source_guard.py -v, and all suites on the exact candidate. Confirm incorrect SHA and dirty checkout fail before validation. Verify a hosted Azure run with the new required parameter and a GitLab run before treating the configurations as active. The previous GitLab file had optional validation and a backend-only manual deploy route; this proposal intentionally replaces it with validation-only. Roll back by reverting the reviewed CI changes; preserve existing release checks.
