# Email Agent v2 — Phase 2

Phase 2 adds the live provider adapter API on top of the encrypted mailbox
foundation.

## Delivered

- Optional PHP IMAP adapter with fail-closed behavior when the runtime lacks
  the IMAP extension.
- Folder listing, message listing, search, message reading and header decoding.
- Seen, flagged and answered flags.
- Move and permanent delete operations.
- Per-mailbox SMTP sending using the encrypted account connection settings.
- Admin-only routes:

```text
GET    /api/dashboard/mail/accounts/{account}/folders
GET    /api/dashboard/mail/accounts/{account}/messages
GET    /api/dashboard/mail/accounts/{account}/messages/{uid}
PATCH  /api/dashboard/mail/accounts/{account}/messages/{uid}/flags
POST   /api/dashboard/mail/accounts/{account}/messages/{uid}/move
DELETE /api/dashboard/mail/accounts/{account}/messages/{uid}
POST   /api/dashboard/mail/accounts/{account}/send
```

All routes inherit the existing Sanctum + admin middleware. Folder names are
validated before they reach the IMAP mailbox string, and credentials remain
encrypted and absent from responses.

## Runtime requirement

The production PHP runtime must have the IMAP extension enabled. Without it,
mailbox routes return HTTP 503 with an explicit readiness message rather than
pretending an account is connected. SMTP sending still requires the account's
SMTP host, port, username and password/app-password.

## QA

Targeted mailbox tests cover encrypted credential non-disclosure, safe account
disablement and the no-IMAP fail-closed path. Full backend QA follows before
deployment.
