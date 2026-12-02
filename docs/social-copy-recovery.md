# Social copy recovery

`social_auto_publish` stores drafts for human review. It does not publish to social platforms.

## Recovery guarantees

- The batch scans past existing drafts, processes IDs in stable order and caps work at 20 posts. A nonpositive configured batch does no generation.
- Before an AI call, a short database transaction marks the selected published blog as needing social copy. Provider/validation failures remain eligible after the recent-publication window expires.
- A provider-unavailable result stops further AI calls in that sweep. Remaining selected blogs stay pending and receive safe failure counts. Existing provider failover/circuit breakers and task backoff remain in control of later attempts; this adds no credentials, paid providers or unlimited retry loops.
- Empty, malformed and unsupported-only output is a failure, not a successful raw draft. Supported nonempty platform copy remains pending human review. This is structural validation, not editorial fact checking.
- The provider call runs outside a database transaction. Saving re-reads the blog under a row lock, merges current metadata, skips newer drafts or unpublished/deleted posts, and rejects copy whose prompt inputs changed during the request.
- A social run refuses unlocked execution when the cache lock service throws. This returns failure without calling the provider. It cannot update the stored agent health record before the normal lifecycle starts; cron/health monitoring must still detect runtime silence.
- Failed event results retain category counts and blog IDs. Social warning messages contain safe categories and exception class names, never raw provider bodies.

## Operational limits

No application can guarantee provider uptime, healthy storage, or an available scheduler. A database failure before the retry marker is written cannot guarantee persistence of that marker. An abrupt worker death can leave an AI request paid for without a stored draft; retries may generate again, but do not publish. Model output still requires human review. Older malformed drafts are preserved and require explicit review, not automatic deletion or rewriting.

Tests simulate overlapping edits and storage/provider failures with mocked providers and blocked HTTP. They do not establish live provider access, real cross-process database locking, or the root cause of the November 19 incident.

## Read-only diagnosis

Read `/api/dashboard/agents/social_auto_publish` and `/api/dashboard/agents/social_auto_publish/logs?limit=200` through an authenticated administrator session. Correlate run IDs and timestamps with category counts and blog IDs. Inspect provider status separately; do not reset credentials, clear drafts, change agent settings or publish as a diagnostic. Provider-exhausted tasks use the existing bounded retry/escalation policy; the durable blog flag lets a later scheduled sweep recover work after dependencies return.
