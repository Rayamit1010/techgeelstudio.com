# P0 Facebook reconciliation runbook (read-only)
The daily publisher already saves the Reel ID before upload, refuses blind retries, and uses shared history locking. The new independent command is a diagnostic, not a scheduler or recovery action.

From the authorized deployed runtime or a protected environment with access to the same journal:
```sh
node social-autopilot/reconcile-facebook.js 2026-11-21 2026-11-26
# Explicitly opt in to GET-only provider checks. Set FB_PAGE_ID to the verified intended Page ID and supply FB_TOKEN from the existing secret store, never in command history.
node social-autopilot/reconcile-facebook.js 2026-11-21 2026-11-26 --provider
node --test social-autopilot/tests/reconcile-facebook.test.js
```

Use LOCAL_SOCIAL_DIR or existing SFTP settings. The command uses strict history reading and does not acquire or remove a publisher lock, change journal rows, upload, or publish. Run during a quiet period; results are a point-in-time snapshot. Exit 1 means the command failed, exit 2 means unresolved rows remain, exit 0 means rows have journal IDs, skips or provider-reported publication (not proof of public visibility). Missing rows, duplicate dates, no saved video IDs, provider errors or unmatched owner require manual investigation. The tool deliberately does not guess Page identity, follow pagination automatically, expose provider bodies, or equate permission failures with missing posts. If the intended Page is not in the first 100 accounts or the provider omits the video owner, use authorized native Page inspection; do not weaken the identity gate.

For each date, record exact Page, journal ID, provider result, public permalink and observed time; distinguish posted, absent, processing, error and inconclusive. Inspect native Page history and verify public visibility before any decision to modify history. Only reconcile with the publisher stopped and exclusive storage lock under an approved change procedure; retain a secure backup and evidence. No historical replay without explicit owner approval, proven absence and duplicate checks. Never clear a hold merely because an API read failed.

Current historical issue: 21–26 November unresolved. This command has not been executed against production, and does not prove that any of those posts exist or are absent. No new credentials or publishing changes required to merge the diagnostic; actual provider read access is a separate prerequisite. Keep deployment and live checks gated.
