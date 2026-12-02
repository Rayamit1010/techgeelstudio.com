# Email Agent v2 — Phase 4

Phase 4 adds safe, scheduled mailbox automation.

## Rules

Each rule belongs to one mailbox and can match the current folder, sender text, and subject text. Supported actions are deliberately non-destructive:

- mark matching messages as read
- flag matching messages
- move matching messages to a selected folder

Rules can be created, edited, deleted, or manually run through the admin API. The scheduler runs enabled rules every five minutes with a bounded message limit.

## Safety boundaries

- No automatic external forwarding or outbound email is allowed in this phase.
- Every rule is mailbox-scoped and ownership-checked.
- Provider failures are recorded on the rule and fail closed.
- Credentials remain encrypted and are never returned by rule endpoints.
- Delete and send remain explicit dashboard actions.

## Runtime requirement

Rules require the mailbox account to be active, configured, and supported by PHP IMAP. When the runtime lacks IMAP, the API returns a clear 503 and the scheduler records the error without fabricating a successful run.
