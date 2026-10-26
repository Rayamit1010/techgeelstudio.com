# Hostinger Email mailbox workspace

The Email Accounts page at `/dashboard/email-accounts` is now a human-operated
mail client, separate from email campaigns and the automation outbox. The agent's
scheduled check remains metadata-only; it does not send messages, delete mail,
read inbox contents in the background, or forward mail to an AI model.

## Included

- Multiple explicitly connected Hostinger Email mailboxes, scoped to the admin
  who connected them (not automatically shared with other admin users).
- All selectable IMAP folders, including custom/nested folders; paginated messages
  and per-folder full-text search. This is not a combined cross-account All Mail view.
- Safe plain-text reading, MIME/charset decoding, attachment downloads up to 10 MB.
  Remote images, HTML execution and tracking pixels are not loaded.
- Explicit mark read/unread; reading uses IMAP PEEK and does not mark read.
- Compose and reply, encrypted workspace drafts, a review screen, and explicit send.
  Replies preserve In-Reply-To/References. No automatic or AI-generated replies.
- Move to Trash, move to any existing folder, and restore by moving back from Trash.
  No permanent deletion, empty-trash, folder deletion or bulk destruction.
- Password rotation with a connection test before saving.

## Deployment and connection

1. Deploy both backend and frontend from the same revision. Run the normal
   migrations (`php artisan migrate --force`) and rebuild the Laravel config cache
   using the existing deployment process. Back up the database first.
2. Enable PHP's **IMAP** extension for the PHP version used by the web app (CLI
   and web PHP can differ). PHP 8.4 uses the PECL IMAP extension. If the hosting
   plan cannot enable it, this adapter cannot read mail on that plan; do not mark
   the feature live. Arrange a suitable PHP runtime or a different mail adapter.
3. Keep HTTPS and a stable, securely backed-up Laravel `APP_KEY`. Passwords and
   draft content are encrypted with it. Never commit mailbox passwords to GitHub.
4. Allow outbound TLS connections to `imap.hostinger.com:993` and
   `smtp.hostinger.com:465` with certificate validation. Hostnames/ports are fixed
   server-side; the browser cannot supply an arbitrary network endpoint.
5. Sign in as the intended admin, open **Email Accounts**, choose **Connect
   mailbox**, and enter the actual mailbox address and mailbox password through
   that HTTPS form. Do this once for each mailbox you want to manage. The agent's
   existing sender identities are not mailbox credentials and are not auto-imported.
6. A successful connection verifies IMAP login and folder listing at that time.
   SMTP is verified only when a reviewed send succeeds. A configured identity or
   installed extension is not evidence of a healthy live mail transport.

This first provider adapter is for **Hostinger Email**. Hostinger-sold Titan email,
Gmail and Microsoft 365 need different provider/auth adapters and are not supported.
Use the provider's webmail for unsupported accounts; do not disable TLS validation.

## Delivery and recovery

- Drafts saved here are separate from the provider's Drafts folder. All server
  folders are readable, but importing/editing server-side draft MIME is not included.
- A send claims a draft under a database lock and requires a content-bound review
  token. A changed draft must be reviewed again. A second send on the same draft
  is refused, including after a browser refresh or duplicate request.
- A timeout can occur after the SMTP server accepted a message. Such attempts
  become `uncertain`; a process crash may leave `sending`. Neither is retried.
  Check delivery with webmail/recipient before deliberately composing a replacement.
- After SMTP success, the app tries to append a copy to a recognised Sent folder.
  If this fails, the response says **sent, copy failed** and the sent workspace
  draft remains available. Do not resend the message to fix a filing failure.
- IMAP move copies the selected UID to the destination and marks the source
  deleted. The app filters deleted source entries but deliberately never calls
  global EXPUNGE (which could erase unrelated messages marked by another client).
  Other clients may show the marked source until their normal expunge cycle.
- Message references bind account, folder, UID and UIDVALIDITY. A changed mailbox
  epoch or moved/deleted message produces a refresh error, not an action on a
  different message. Refresh after a move before acting on the destination copy.
- Recognised English Trash/Sent names are auto-detected. If Trash is not recognised,
  use Move to select the appropriate existing recovery folder; deletion does not
  guess a destination or fall back to permanent removal. Provider retention rules
  can still clear Trash independently of this app.

## Privacy / operational scope

Credentials are encrypted at rest and hidden from API serialization. Each mailbox
route requires an authenticated admin and owner-scoped account lookup. General
audit logs record action metadata, not recipients, subjects, message bodies or
passwords. API responses are private/no-store; inbox bodies are fetched on demand,
not persisted. Workspace drafts and sent records are encrypted in the database.
Protect/retain those database backups as confidential mail data.

Not included: attachment uploads, CC/BCC, reply-all, forwarding, folder creation,
bulk actions, automatic mail triage, automatic sending, or scheduled synchronization.

## Verification

Automated tests use fake mailbox/SMTP transports; they never send or delete real
mail. `MailboxWorkspaceTest` covers authentication, ownership, encrypted storage,
audit redaction, folders/search, safe attachment delivery, explicit read-state
changes, reversible trash/restore, reply headers, review freshness, cross-account
drafts and duplicate/uncertain-send protection. `MailboxSafetyTest` covers reference
integrity, HTML-to-text fallback, MIME attachments and no-expunge/TLS safeguards.

Run `php artisan test --filter=Mailbox` in backend; run TypeScript, scoped ESLint
and production build in frontend. The GitHub CI workflow includes these files.

Before live release, use a dedicated test mailbox and an explicitly chosen test
recipient to verify connection, Unicode folders, pagination/search, plain and
HTML-only MIME, attachment downloads, reply threading, Sent copy, read-state,
Trash/restore, wrong-password errors and a second admin's isolation. Live-provider
behavior and browser end-to-end operation are not established by mocked tests.
