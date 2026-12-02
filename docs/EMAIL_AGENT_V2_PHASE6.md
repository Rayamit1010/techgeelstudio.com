# Email Agent v2 — Phase 6

Phase 6 makes reply learning real while keeping it bounded and reversible.

## Delivered

- Approved, rejected, and edited reply outcomes update a versioned,
  company-scoped preference profile.
- The profile learns only aggregate counts, message category, and generic
  greeting/sign-off style signals; message bodies, credentials, prices, and
  private content are never stored as learning data.
- Learned style is applied to deterministic drafts and provided as an
  instruction to optional AI drafting.
- Admin endpoints expose a redacted profile and provide an explicit reset:

```text
GET  /api/dashboard/mail/reply-learning
POST /api/dashboard/mail/reply-learning/reset
```

- Learning remains separate from the verified business-facts file. Facts and
  outbound approval gates are unchanged.

## QA gates

- profile updates for approved, rejected, and edited outcomes;
- edited content is reduced to generic style signals only;
- reset removes learned preferences;
- generated drafts use learned greeting/signature without leaking profile data.
