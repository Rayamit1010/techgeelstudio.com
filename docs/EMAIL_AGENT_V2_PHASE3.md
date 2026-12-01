# Email Agent v2 — Phase 3

Phase 3 connects the live mailbox API to the dashboard.

## Delivered

- Added a unified mailbox at `/dashboard/mailbox`.
- Account selector for every active mailbox.
- Folder navigation with provider-discovered folders and safe fallbacks.
- Message search/listing with unread state.
- Message detail view that marks messages seen.
- Move and permanent delete actions.
- Compose and send through the selected account's SMTP configuration.
- Responsive layout for desktop, tablet, and mobile.
- Added navigation and command-palette entries.

## Safety

- The UI never receives mailbox passwords or OAuth refresh tokens.
- Provider errors are shown as actionable status messages; no fake messages are rendered.
- Destructive delete requires an explicit confirmation.
- The backend remains the authorization boundary for every mailbox operation.

## Runtime requirement

The dashboard is fully wired, but live inbox/sending requires an active mailbox account with valid IMAP/SMTP settings and PHP IMAP enabled on the production runtime. If the provider is unavailable, the UI fails closed and reports the exact backend error.
