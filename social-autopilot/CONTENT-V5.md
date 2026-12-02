# Content engine v5: credible copy and service-specific next steps

This upgrade builds on the Facebook/Instagram runner deployed by PR #49. It does
not start another publisher, change account settings, activate more platforms or
publish a demonstration. Existing locks and per-platform outcome recovery remain.

## Implemented

- Remove unverified client names, business statistics and commercial promises
  from the AI brand brief. Client proof remains set aside. Existing case-study
  and testimonial rotation keys now produce labelled worked examples and buyer
  decision guides, preserving the rotation mix without soliciting client claims.
- Route CTAs by topic: advertising, automation, websites, SEO, email, content or
  general strategy. Use the contact page with platform/date UTMs; published blog
  promotions retain their article destination. This creates attribution links,
  not proof that a CRM attribution integration is working.
- Use a direct message invitation for Instagram instead of assuming the audit
  URL is in the bio. No unapproved free offer or turnaround promise is appended.
- Clean imported link-bearing sentences together to avoid broken residual CTAs.
- Produce dedicated Facebook Reel copy with the link in its caption; photo
  posts retain a separate first-comment link.
- Validate actual final caption payloads, creative rows and public proof before
  rendering/hosting/publishing. Check missing text, length limits, unfinished
  placeholders, incomplete CTAs and a conservative set of unapproved claims.
  This is a guardrail, not a comprehensive factual or legal verification system.
- Validate blog promotions before selection; unsafe/malformed blog briefs use
  the normal topic-selection path. Blogs no longer bypass the quality gate.
- Record `contentChecks` policy/status/platforms/time in previews and successful
  publishing history so an operator can identify which policy checked a post.

## Verification and release

Focused tests cover fallback topics, long captions, malformed provider content,
unapproved proof in points and captions, imported URLs, CTA routing, blog fallback,
Facebook Reel copy and existing publishing recovery. Provider publication is mocked.
CI runs the full repository checks. No new provider-backed content was published.

This branch is not automatically deployed. Before rollout, inspect draft examples
for each service and confirm the current production history remains untouched.
After release, verify `contentChecks.policy=content-v5`, final copy and both public
platform receipts on the next eligible scheduled post. Do not clear today's guard
or republish already completed material to exercise this release.

## Still separate work

The branded design upgrade in PR #48 is separate and has not been integrated here.
The six-month spreadsheet is a planning artifact, not yet the runner's content
queue. No claims of automatic calendar import, trend popularity, narration,
video retention learning, new social-platform access or measured lead gains are
made by this upgrade. Provider diagnostics, structured calendar ingestion and
verified performance-based experiments are follow-on work, not completed features.
