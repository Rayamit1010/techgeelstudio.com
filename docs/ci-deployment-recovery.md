# CI and Hostinger deployment recovery — 28 October 2026

## Verified incident evidence

Default branch inspected: `15905911b22594e7c23899a1661109989fcf894a`.

| Repository / workflow | Run | Observed failure stage |
| --- | --- | --- |
| techgeelstudio.com / Backend deployment | 40504305874 | runner_id=0, no steps; job log unavailable |
| techgeelstudio.com / Main CI | 40504305897 | all three jobs: runner_id=0, no steps |
| techgeelstudio.com / Mailbox PR CI | 40522830717 | all three jobs have no steps/logs |
| techgeelstudio.com / Daily Blog Publish | 40544462728 | runner_id=0, no steps |
| techgeelstudio.com / Production Smoke Monitor | 40595477954 | runner_id=0, no steps |
| LinkedIn AI Suite / Pilot liveness | 40593858684 | no steps/logs |
| LinkedIn AI Suite / Hostinger inspection | 40472895447 | runner_id=0, no steps |

GitHub's account email reports all 2,000 included Actions minutes consumed and a
November 1, 2026 reset. That is strong evidence for an account-capacity blocker;
the job annotation endpoint is unavailable through the current connector, so
billing enforcement has not been independently confirmed from an annotation.

These failures are not executed test failures or evidence of an outage. The
deployment shown above never reached SSH. Repeatedly rerunning it does not repair
the application or restore allowance.

## Changes in this recovery patch

- Read the inline SFTP_KEY used by Actions, without persisting or printing it.
- Preserve file-based key and password compatibility. A malformed configured key
  fails explicitly instead of silently switching to password.
- Handle blank optional host/port/user secrets consistently with existing defaults.
- Make the script import-safe for offline tests.
- Abort on failed uploads/directory operations; never migrate an incomplete upload.
- Fail the process on Laravel command errors using actual SSH exit status.
- Clear stale configuration before migrating; stop on the first required failure.
- Exclude environment files, database/storage/vendor and generated Laravel caches.
- Verify HTTPS health with certificate verification, HTTP failure handling and
  the actual status=ok JSON contract.
- Close connections on success and failure.
- Add CI manual dispatch, bounded job durations and cancellation of superseded CI.
  Production deployment cancellation remains disabled.
- Add offline deployment regression tests to CI and deployment preflight.

This does not implement atomic release directories or database rollback. A failure
after uploads can leave changed files on the server; failure reporting is now
truthful but does not itself restore the previous release. Preserve a verified
file/database backup before production work.

## Verification performed

26 standard-library unittest cases pass with mocked SSH/SFTP.
Python compilation and whitespace checks pass.
Workflow YAML is parsed and checked for required jobs/triggers and regression steps.

The real Paramiko package is not installed in this isolated workspace, and the
outbound proxy cannot be reached. No real SSH authentication/upload was tested.
PHP/Composer and application dependencies are unavailable here; the full
Laravel/Next.js suite still requires a functioning runner. No claims of green
full CI, successful production deployment, or resolved account billing.

## Recovery sequence

1. Check GitHub Settings → Billing and licensing → Actions usage/budgets for
   Rayamit1010. Restore execution capacity or wait for the stated reset.
   Owner approval is required before enabling billable overage or buying anything.
   Do not make private repositories public to avoid charges.
2. Read the failed job annotations in GitHub and record the exact account/runner
   reason. Do not assume every historical failure has the same cause.
3. Run the recovery PR CI once after capacity is restored. Fix actual executed
   failures; do not skip tests or expand known-failure baselines to force green.
4. Rebase/update the mailbox PR after the recovery patch lands and rerun its CI.
   Preserve the mailbox-specific lint/IMAP configuration when resolving CI changes.
5. Confirm target `techgeekstudio.com`, current backup and deployment approval
   before merging a deploy-triggering change or rerunning a production workflow.
   Obtain approval through the normal owner path; no secrets in chat.
6. Verify deployment credentials, server PHP 8.4/extensions, installed Composer
   dependencies matching the lockfile, writable storage/cache and database access.
   This patch still excludes vendor; it does not update Composer dependencies.
7. For strict host verification, supply SFTP_KNOWN_HOSTS_PATH pointing to a
   separately verified known_hosts file. The compatibility default still trusts a
   new host as before; pinning must be completed before treating SSH identity as
   independently verified. Do not trust a network scan alone as identity proof.
8. Deploy backend first and verify HTTP/JSON health and authorized authenticated
   smoke checks. Then rebuild/publish the frontend and verify real blog content.
9. Re-run read-only production checks and LinkedIn pilot checks on their current
   branches. Do not redeploy historical commits just to turn old runs green.
10. Record successful run IDs and deployed commit. Only then mark recovery done.

## Cost prevention without removing coverage

The main smoke workflow is configured every 15 minutes (96 scheduled runs/day).
There are also two daily frontend builds, pushes, pull requests and LinkedIn
checks sharing account capacity. Actual billed minutes depend on executed runs
and current GitHub billing rules; this is not a measured usage breakdown.

This patch cancels superseded CI and bounds duration. It does not silently reduce
monitoring, disable scheduled publishing or remove tests. After inspecting actual
usage, choose an owner-approved monitoring cadence or separately provisioned
runner/monitor. New self-hosted runners have security and maintenance costs and
are not installed on the production web server as a shortcut.

## Current access limits

GitHub repository reads/writes are available. The Hostinger hosting connector
operations are not exposed, and the local MCP configuration has no Hostinger
server. The environment has no configured deployment secrets and its network
proxy is unreachable. No credentials were read from unrelated files or copied
from GitHub Secrets. Production replacement remains pending access and approval.
