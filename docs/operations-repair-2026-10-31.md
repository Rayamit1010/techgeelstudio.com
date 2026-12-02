# Operations repairs — 31 October 2026

## Confirmed problems addressed

- Customer emails prepared inside the agent runner could be swallowed into the owner's digest. A held or cancelled email was nevertheless counted as sent and could advance lead notes/status. Internal reports alone now enter the digest; customer touchpoints retain the approval gate and advance only after the mail transport returns a submission receipt.
- Prepared emails now retain their lead, sequence step, CC and BCC. Reviewing a linked draft advances its lead once. Pending, discarded and in-progress drafts pause that step rather than repeatedly generating AI copy. Duplicate send clicks are rejected atomically, and unresolved in-progress submissions stay visible for investigation.
- Explicit test leads are excluded from prospect metrics, scoring and customer follow-up. They remain visible in CRM, with an administrator test flag. Opted-out and closed leads are also protected at approval time.
- Open SEO findings for retired URLs were not reliably rechecked. Historical public URLs now participate in the audit; healthy checks reconcile findings, repeated faults update the existing alert, and improved severity replaces outdated severity. Findings are not blindly cleared.
- Static exports contained only a lead-detail template for ID 0, leaving real CRM detail links at 404. Apache rules now serve the template and its exported RSC files while the client selects the real positive ID from the browser URL. Failed API reads show an error/retry state. Obsolete in-flight reads are cancelled.

## Operations evidence and remaining verification

The four stored critical SEO records refer to the homepage, the CRM-automation article ending `PKDB`, the retired graphic-design article ending `XkUY`, and the retired PPC article ending `DAQD`. The first two returned 200 during the review; the latter two redirect to healthy replacement pages. A fresh origin-side latency measurement is still needed for the historical slow-PPC finding. The patch resolves alerts only from new checks.

CRM #50 had existing correspondence despite its `new` status. Its status was corrected to `contacted`, preserving existing notes and adding the outstanding booking question. This persisted after reload. No customer response was sent; a human still needs to check the latest thread and answer that question.

The contact page and API health check responded successfully, validation rejects an empty submission, and the October 29 controlled test exists in CRM with a received owner notification. The October 31 digest reached Gmail with passing SPF, aligned DKIM and DMARC. These establish prior delivery, not a new end-to-end test of this patch. A live submission and mailbox receipt must be checked after deployment.

The security task's `/api/composer.json` URL returned 404 in the final check. This patch makes no unrelated hosting changes based on that historical task.

## Schema and data changes

Migration `2026_10_31_000001_track_test_leads_and_outbound_touchpoints` adds `leads.is_test`, `agent_outbox.lead_id`, `lead_step` and `bcc`.

It flags only the two verified legacy tests, requiring both matching IDs and names: #52 `TESTING`, and #53 `TGS DELIVERY TEST 20261029-1537 DO NOT FOLLOW UP`. It discards their matching pending customer-follow-up email/WhatsApp drafts with an audit reason. It does not delete leads or discard real-customer drafts. New explicit `TGS DELIVERY TEST` and `TGS CONTACT HEALTH CHECK` names are recognized as tests; ordinary names containing “Test” remain prospects.

## Validation

The counts below describe the original `d4e9307` revision. Use the current PR
head's hosted CI run for the follow-up resilience changes described below.

- Full backend suite: 130 tests, 614 assertions, zero errors/failures/skips, using PHP 8.5.10 via the official PHP WASM CLI and the existing Composer lockfile. Native production PHP 8.4 verification remains a deployment check.
- Frontend: TypeScript and production static export passed; 272 pages generated. Content and lead-route tests passed (6 tests).
- Changed dashboard pages and route helper are included in the scoped CI lint gate; route tests are included in CI.
- The new regression tests exercise the real array mail transport and listeners, including held/cancelled submissions, approval, CC/BCC preservation, duplicate submission, opt-outs, test exclusions and historical SEO reconciliation. They do not contact a real customer or prove inbox delivery.

## Follow-up resilience repair — 1 November 2026

- Proposal, nurture and reactivation selection excludes pending, discarded,
  in-progress and sent touchpoints before the batch limit. The sequencer scans
  candidates in bounded database chunks and counts available work rather than
  held leads against its limit. Nonpositive limits disable preparation.
- Email and WhatsApp have separate submission markers. New multichannel steps
  record WhatsApp intent before attempting either channel; email approval or
  failure cannot erase the outstanding WhatsApp work. Historical email markers
  do not replay old WhatsApp messages. Day-30 WhatsApp drafts remain reviewable
  after the email completes.
- Linked WhatsApp drafts use a stable lead/step identity and recheck the current
  phone and lead eligibility at approval. Discarded/in-progress/sent drafts are
  retained rather than regenerated. Sent outbox records also serve as submission
  evidence when a CRM notes update was interrupted.
- An uncertain approved submission stays `sending` with its error visible in
  the automation panel. A second send click returns 409. Missing WhatsApp
  configuration and explicitly cancelled email return to `pending` because no
  transport submission occurred. WhatsApp POSTs have no automatic HTTP retry:
  provider acceptance followed by a timeout must not trigger an immediate
  duplicate POST.
- CI bounds job duration, cancels superseded CI runs, uses read-only repository
  permissions and preserves JUnit reports for seven days. The test process itself
  is a hard gate; an empty, malformed or failing test report cannot pass the
  report validator. No failure was added to the known-failures baseline.
- `FollowUpResilienceTest` covers blocked batches, channel approval order,
  one-channel failures, recipient changes, legacy behavior, final-day drafts,
  uncertain submissions and disabled limits. `CiTestReportTest` exercises the
  actual report validator as a child process. Mail uses the array transport and
  WhatsApp HTTP responses are faked; these tests send no customer messages.

### When an approved submission remains `sending`

Do not reset or bulk-resend the row. Check provider/mail logs against the draft
recipient, channel and attempt time. If acceptance is confirmed, reconcile that
specific draft and its lead step as submitted. If non-submission is confirmed,
an operator may reopen only that draft for review. If evidence is inconclusive,
retain the claim and investigate; SMTP acceptance still does not prove inbox
delivery. The UI deliberately does not offer an unverified resend.

### When CI fails before setup

The original run 41223798895 failed with `runner_id=0` and no steps across all
three jobs, matching earlier main-branch failures. Its November 1 retry executed
on assigned runners and all three jobs passed. This establishes runner recovery,
not the historical account/billing cause: the connector could not retrieve the
original annotation bodies.

If it recurs, inspect the GitHub job annotations before changing application code.
Retry one CI job after runner access recovers, then run the full PR CI. Account
restriction, payment, spending-cap and runner changes require the account owner's
specific decision. These CI safeguards do not bypass GitHub account restrictions
or rerun deployment/publishing workflows automatically.

## Deployment after explicit hosting approval

1. Back up the production database, current application files and root `.htaccess`. Check available PHP 8.4 and normal repository deployment credentials without copying secrets into source or logs.
2. Use a complete checkout of this PR, including all original public assets. Do not upload the sparse QA build from this workspace. Pause the customer-follow-up runner briefly during the schema/code transition; preserve all existing autonomy settings.
3. Apply the migration with the production PHP CLI (`php artisan migrate --force`) before resuming agents that use the new columns. Deploy the matching backend, rebuild Laravel caches, build/export the complete frontend, and deploy its assets plus the root `.htaccess`. Backend-only deployment does not fix the static detail-page route.
4. Verify API health, authenticated lead-detail reads and direct/client navigation to `/dashboard/leads/50/`. Check a nonexistent positive ID displays the CRM not-found state and that template ID 0 never fetches a real lead.
5. Confirm #52/#53 are marked as tests and their matching pending drafts are suppressed. Keep real-customer drafts for individual review. Do not approve all waiting messages to test the repair.
6. Submit one clearly marked `TGS CONTACT HEALTH CHECK` enquiry using an owner-controlled address. Match the API result to the stored CRM record and the received owner notification, including timestamps/message ID. Confirm no prospect metric or follow-up sequence includes that test. SMTP acceptance alone is not inbox delivery.
7. Run an explicit technical SEO audit and inspect the four historical findings. Close only faults disproved by that run; retain the slow-page finding if origin latency still exceeds its threshold. Check the next digest against CRM and the approval queue.
8. Resume the normal runner only after schema, delivery controls and smoke checks pass. Hostinger access/deployment was blocked by automatic approval review during this work; no live application deployment was performed.

## Rollback

### Automated release safeguards

Main-branch CI success now triggers `Deploy Backend`; its successful completion
triggers `Daily Blog Publish`. Each production workflow serializes its own runs
and rejects a stale revision. A shared server lock prevents overlapping backend
and frontend uploads, and the frontend checks the current backend/schema marker
after acquiring that lock. Failed recovery or an interrupted job retains the
lock; verify that no release is active before an operator clears it.

The backend release takes a native MySQL/MariaDB dump and code archive in a
private owner-only directory outside `public_html`. It acquires the agents'
existing cache locks during maintenance, uploads through private staging files,
and checks every upload and command exit. Migration and schema verification must
pass before the site reopens. Known failures restore previous code without
rolling back user data; failed recovery retains maintenance for investigation.

The frontend backs up its current files, publishes hashed assets before pages,
copies the repository root `.htaccess` last, and restores its prior archive if
upload or health verification fails. API data and previous hashed assets/blog
directories are preserved. The public `/.well-known/tgs-release.json` identifies
the frontend/backend commit after successful deployment. Backup locations are
recorded in the deployment log; database/config contents are never printed.

The release requires the existing PHP 8.4 CLI, persistent cache locks, native
database dump utility, tar, SSH/SFTP and the configured GitHub deployment secrets.
If preflight cannot establish these, it stops before application uploads.

Restore the prior application/frontend/Apache files if smoke checks fail, preserving the database backup and audit history. The added columns can remain while rollback is assessed. Keep customer-follow-up agents paused if restoring code that lacks test suppression or reliable submission tracking. The migration rollback deliberately does not reopen discarded test drafts.
