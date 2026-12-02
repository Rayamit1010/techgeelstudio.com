# Email Agent v2 — Phase 1

Phase 1 establishes the secure multi-mailbox foundation.

## Delivered

- `mail_accounts` table with provider, identity, capabilities and sync status.
- Credentials stored with Laravel's encrypted array cast; they are never
  returned by an API resource.
- Admin-only CRUD API:
  - `GET/POST /api/dashboard/mail/accounts`
  - `GET/PUT/DELETE /api/dashboard/mail/accounts/{account}`
- Delete is reversible at the data layer: the mailbox is disabled and its
  credentials are cleared instead of silently removing the audit record.
- Provider choices are explicit: `custom`, `hostinger`, `gmail`, and
  `microsoft`.
- Regression tests cover credential non-disclosure and safe disablement.

## Not yet enabled

Phase 2 adds provider adapters and real mailbox synchronization. Until then,
these records intentionally do not read inbox contents or send through a
per-account transport. This prevents a saved password from being mistaken for
a verified connection.

## QA evidence

```text
php artisan test --no-coverage
96 warnings, 23 passed, 553 assertions
```

The warnings are the repository's existing Windows `file_get_contents` test
warnings; there were no failing tests.
