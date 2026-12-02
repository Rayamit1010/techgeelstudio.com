# Shared release lock race recovery

Incident: backend run 46555950239 authenticated over SSH and failed with generic SFTP Failure at almost the same instant frontend run 46555603121 completed. All CI checks passed. The failure does not establish a specific server operation; the lock race is a credible source defect, not a confirmed production root cause.

The earlier lock acquisition checked existence after failed mkdir, but if the previous owner removed the directory before stat, it re-raised the original error. The new code retries this race at most three times, waits on a verified existing lock for up to ten minutes, reports the stage, and never removes a lock based only on age. Owner-record failure, permissions, ambiguous status, and exhausted retries stay fatal. Recovery failures intentionally retain the lock; age alone must never override that signal.

## Operator recovery

Inspect the private lock owner, active provider jobs, maintenance mode, previous backups and agent-lock state via authorized Hostinger access. Do not clear a lock until confirming the owning job is terminated and rollback/health state is safe. Never expose SSH secrets or private backup contents. Do not rerun indefinitely. After safe recovery, run the exact current main release through normal CI and check both backend and frontend markers plus actual live content. A successful HTTP status alone does not establish the correct frontend revision.

No production settings or content are changed by this candidate. Regression tests use mocked SFTP only; live race recovery is not proven until the release completes.
