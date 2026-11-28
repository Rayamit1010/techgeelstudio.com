# Keyword audit implementation and release record

Source base: `e69fe17f71b33565185274e6f85cc7ab474499a1` on `main`.
Target website: https://techgeekstudio.com/
Status: deployed to techgeekstudio.com from reviewed commit `1f397220594d490d17aa3d74cadfc393c9fefb1e`; PR #62 merged as `8db42a03ee5bb1c8a171aa188472b7fe48c8360e`. GitHub hosted CI is blocked before execution by account billing/spending limits. The user explicitly requested publication; release used the tested static artifact through Hostinger File Manager.

## Delivered

- Added three commercial destinations: `/services/conversion-tracking/`, `/services/google-shopping/` and `/services/website-maintenance/`.
- Added service-specific enquiry presets, written scoping/pricing boundaries, FAQs, sitemap entries and contextual links from existing service pages and the services hub. Grouped related keywords into these pages rather than creating a page per variation.
- Repositioned PPC as cross-channel planning and Google Ads as channel execution; retained both self-canonical pages. No redirect/merge without query-to-page evidence.
- Replaced the email page's SEO proof/reading block and content-marketing FAQs with relevant resources and email-specific answers. Google Ads now has its own FAQs.
- Replaced obsolete Smart Shopping offering text, corrected the shared Core Web Vitals FAQ, removed the unverified 10x+ ROAS claim and aligned PPC fee language with published plans.
- Separated Shopify builds/migrations from ecommerce SEO and AI marketing from the already-existing AI Search Visibility page. The latter is already in `main`'s sitemap and is now discoverable from service navigation; it was absent from the audited production sitemap.
- Strengthened WooCommerce delivery, n8n reliability and lead scoring/routing sections with acceptance criteria.
- Corrected service-card/process heading hierarchy, removed empty duplicate FAQ sections, aligned Service schema name with the H1, and added FAQ expanded-state controls.
- Added narrow reviewed display correction for the published technical SEO checklist's FID <100ms target, replacing it with INP <=200ms in static output and the SPA API fallback. The raw article database has NOT been edited. Keep this adapter until the source article is corrected; unrelated historical articles are unchanged.
- Updated Next.js and eslint-config-next from 16.4.3 to exactly 16.4.6 after the build flagged a known vulnerability. No security warning was bypassed to declare the release passed.

## Local validation

Runtime: Node 24.22.3. These are local results, not hosted CI or production checks.

| Check | Result |
| --- | --- |
| Dependency installation | `npm ci --ignore-scripts --no-audit --no-fund` passed before the patch; targeted patch install passed afterward |
| Full frontend regression entrypoint | `bash scripts/ci-portable.sh frontend-test`: 40 passed, 0 failed, including 6 new SEO/routing/editorial regressions |
| TypeScript | Full static build typecheck passed; standalone `tsc --noEmit` also passed |
| Changed-file ESLint | Passed for service pages, shared service template, new templates/data, FAQ/CTA and sitemap files |
| Production static export | `NEXT_EXPORT=true npm run build`: exit 0; 280 routes generated, including all three specialist pages |
| Exported HTML acceptance | `python scripts/verify-seo-release.py`: 8 grouped checks passed (H1, canonical, Service/Breadcrumb schema, enquiry routes, service discovery, email FAQs, commercial ownership, corrected article and sitemap) |
| Diff whitespace | `git diff --check` passed |
| Dependency audit after patch | No Next.js advisory; 0 critical/high. Seven moderate development-tool findings remain in the typescript-eslint/minimatch chain. This is NOT an all-dependency security clearance. |
| Visual browser inspection | Not verified: the cloud browser could not reach the local preview and its policy refused that error-page route. No workaround attempted. |
| Live lead delivery | Not tested; no production test enquiries submitted |
| Search Console / ranking baseline | Unavailable; connected project and ranking requests returned `Insufficient plan` |

Node's direct TypeScript test imports emit an informational module-type warning. The existing static-export API/middleware warning also remains; neither is represented as a new runtime error or a security clearance.

## Release gates and procedure

1. Review the PR content, exact touched paths and validation. Confirm deployment to techgeekstudio.com before overwriting existing pages.
2. Run hosted checks when runner/billing capacity permits. A missing or blocked run is not a pass. The shared portable frontend-test entrypoint now includes the six regressions, so the same tests run in GitHub/Azure where that entrypoint is used.
3. Re-read deployment settings: hPanel's `fix-lock` branch resolves to `4cc2e785bb20d14b9c2c50d261b0f03d38d94d9a`; implementation base is `main` at `e69fe17...`. Do NOT assume a merge to main updates the currently configured hPanel branch. Do not switch deployment branches casually or push changes to fix-lock to force a release.
4. Capture the current frontend artifact and manifest. Use the existing scoped frontend release procedure. Preserve Laravel `/api`, backend code, uploads, environment files, credentials and server routing. Do not extract a generic archive destructively over the entire public_html tree.
5. Publish the approved build artifact through the agreed release path. Verify the three new URLs, changed existing pages, title/H1/canonical, sitemap and static assets against the deployed artifact.
6. Perform an explicitly identified controlled lead-delivery test and check CRM/mail/analytics acknowledgement. The local routing tests do not prove delivery.
7. Review desktop/mobile rendering and FAQ behavior on the accessible deployed/staging website before closing the visual gate.
8. Capture GSC query/page/country data and real qualified leads when available. Re-evaluate overlap after enough data accumulates; do not promise rank gains or traffic outcomes.

## Rollback

- Restore the previous frontend artifact and its manifest using the same scoped procedure; preserve API/backend/uploads/routing.
- Recheck homepage, affected service routes, existing enquiry flow and asset loading.
- Revert content changes in source if needed so the next build does not reintroduce them. Retain the Next.js security patch unless a separately diagnosed dependency regression requires another supported patched version.
- Correct the published article at its original API/editor source when access is available; the current compatibility adapter is deliberately not a database backfill.

## Remaining prioritized tracker

| Priority | Item | Acceptance |
| --- | --- | --- |
| P0 | Approve and reconcile the release path, then deploy | Exact approved artifact live, API preserved, URL and delivery checks passed |
| P1 | Desktop/mobile and live enquiry QA | Rendered pages, FAQ behavior and end-to-end delivery verified |
| P1 | Edit the original technical SEO article | API/editor source uses INP and correct threshold, not just display adapter |
| P1 | GSC query/page/country baseline | Real query ownership, clicks and qualified lead baseline; no invented metrics |
| P2 | Remaining development-tool advisories | Supported dependency resolution and rerun of relevant checks |
| P2 | Evidence for specialist delivery | Reviewed example audit, supported-platform list and actual test evidence before making performance claims |
| P2 | Existing comparison/industry/city content | Refresh from query evidence; avoid another duplicate Shopping comparison or thin city templates |

Reference guidance checked: https://web.dev/articles/inp ; https://support.google.com/google-ads/answer/2454022 ; https://support.google.com/google-ads/answer/13262500 ; https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/ . These support technical terminology, not an outcome guarantee.

## Verified production release

- User approved publication with “Please make it live.”
- Fresh Hostinger manual backup completed before extraction; latest backup displayed `2026-11-29 00:01` in hPanel.
- Scoped archive: 1,839 frontend files. Excluded API, backend, storage, uploads, credentials, hidden files and server routing. Existing backend and old assets were retained.
- Archive SHA-256: `a18a9d460d7e03c9ed18ce9138890273dbe1f37a56071104ba3dca934ae6a023`.
- Nine live HTML pages (home, services hub, all three new pages, PPC, Google Ads, email marketing and contact) returned HTTP 200 and matched the local tested artifact byte-for-byte.
- Sitemap returned HTTP 200 and contains all three new service URLs.
- `/api/health` and the published blog API returned HTTP 200 JSON responses after deployment.
- Eight sampled font/CSS/JS assets returned HTTP 200.
- Live browser verified the new service titles/H1s, desktop layout, FAQ expansion and the tracking-page enquiry form's selected service. The contact route loads. A later controlled form and notification-delivery test is recorded below; independent CRM row verification is still pending.
- Mobile visual QA remains unverified. Two GSAP missing-target warnings were observed on an empty optional proof block; no application runtime exception was established.
- The first root-dot extraction target was rejected with 403. Corrected flat archive extracted successfully into explicitly named `public_html`; publication was then checked independently on the public domain.
- GitHub Actions run `46175656338` is a billing-blocked run, not a passing run. Native Hostinger publication did not depend on a GitHub runner. hPanel Git branch settings were not changed.

The earlier local-only table and pre-release gates above describe the pre-publication checks; this production record is the current deployment state. Original article database correction, Search Console query baselining and independent CRM record inspection remain outstanding.

## Controlled enquiry test — 29 November 2026

- User authorized the remaining end-to-end delivery test with “Ok just doit”. Submitted exactly one clearly labeled test: `QA TEST TGS-20261129-001 — please ignore`, using Amit's managed mailbox as the contact email.
- Live contact form advanced to “Your request is in.” and the optional details step after submission; no duplicate lead was submitted.
- The notification was received in the connected Gmail inbox at 00:15 IST. Subject: `New Lead: QA TEST TGS-20261129-001 — please ignore [Conversion Tracking & GA4]`. Gmail message ID: `1a22379c8c477fa4`.
- Read the delivered message: service interest, test website, goal Other, source contact URL and campaign `TGS-20261129-001` were preserved. Gmail authentication headers reported SPF, DKIM and DMARC pass. Notification addressed admin and copied Amit's connected Gmail; direct receipt in admin's separate mailbox was not inspected.
- The test contact's Hostinger INBOX had no matching notification; this internal alert is addressed to admin/CC Gmail, not the enquirer's address. An enquiry acknowledgement email is not claimed verified.
- Independent CRM inspection is blocked by the admin sign-in screen at `/dashboard/leads/`. Form acknowledgement and notification delivery passed; the CRM row, delivery status fields and analytics conversion ingestion remain unverified. No authentication bypass was attempted.
- First landing page in the email was `/dashboard/agents/`, reflecting the existing browser's earlier visit; this was not a clean first-visit attribution test.
- The labeled test record was retained for inspection, not deleted or counted as a qualified lead.
