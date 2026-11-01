# Email Agent v2 — Phase 5

Phase 5 adds the mailbox automation workspace at `/dashboard/mailbox/rules`.

## Delivered

- Account-scoped rule list with encrypted-provider boundaries preserved.
- Create and edit rules with folder, sender, subject, action, and enabled state.
- Safe actions: mark read, flag, and move to a mailbox folder.
- Enable/disable, run-now, and delete controls with status and last-error visibility.
- Five-minute server scheduler from Phase 4 remains the automatic execution path.
- Navigation and command-palette entries for the rules workspace.

## Safety boundaries

Rules cannot send, delete, forward, or expose credentials. A rule run is bounded by the server limit and remains scoped to its mailbox account. Provider failures are shown as rule errors and do not silently retry destructive actions.

## Verification

- `npx tsc --noEmit` passes.
- Existing repository lint baseline still reports unrelated pre-existing errors; CI remains the release gate.
