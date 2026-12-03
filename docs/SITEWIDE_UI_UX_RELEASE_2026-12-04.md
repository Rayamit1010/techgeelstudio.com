# Public website UI/UX enhancement — release candidate

Source baseline: `b54fc5efc8d43ea495d392fdaab5f52af4f0c7ff` on main.
Target: https://techgeekstudio.com/
Status: implemented candidate; not deployed. Existing live green-and-cream homepage retained.

## Changes

- Apply the current green, cream and forest palette to public-page navigation, buttons, forms, cards, footer and service templates. The presence of the public navbar scopes presentation away from dashboard, client portal, authentication and embeds.
- Replace the generic animated orbit on service pages with a scope panel populated from each service's real included services. Add service breadcrumbs and working links to included scope, process, pricing (where offered) and questions (where present).
- Make Services a click/keyboard disclosure: Enter/Space, Tab through real links, Escape to return focus, focus departure and outside click to close. Correct active route matching with trailing slashes and expose aria-current. Include the three specialist commercial pages in both service menus.
- Give the mobile navigation dialog an internal Close control. Keep the existing safe-area bottom navigation.
- Rebuild shared Quick Navigation as real destination links with accessible category buttons and 44px targets. Replace nonexistent service fragments and industry fragments with existing pages.
- Add unique FAQ answer IDs and aria-controls relationships while preserving indexable FAQ copy and structured data.
- Keep contextual chat suggestions silent and closed until opened by the visitor; do not prompt on contact/audit/checkout forms. Remove the second WhatsApp launcher; the chat widget's launcher remains.
- Use native browser scrolling. Shared GSAP hooks skip and revert effects when reduced motion is enabled, including preference changes while the page is open.
- Remove scroll-triggered audit interstitials. Explicit audit controls remain. Desktop exit intent requires 45 seconds, respects form focus and is disabled on private/form routes.
- Remove the market template's nested main landmark. Retain page URLs, metadata, service copy, enquiry endpoints and published prices.

## Verification

- Current live homepage, SEO service page and pricing page inspected before changes; confirmed inconsistent branding between page families.
- Changed TypeScript files: ESLint passed. TypeScript check passed.
- Portable frontend regressions: 52 passed, zero failed.
- Production static export: passed with Next.js 16.4.6, including the earlier security patch.
- Existing static SEO acceptance: eight grouped checks passed.
- `python scripts/verify-public-experience.py out`: 228 public routes inspected, 277 exported index documents total, zero broken shared navigation destinations, service section destinations or FAQ control relationships. This checks generated HTML, not just source strings.
- Generated reading lists are build outputs; unrelated source changes to them are excluded from this patch.

## Pending gates and limits

- Browser visual and interactive verification of this candidate at phone/tablet/desktop widths remains pending. Local preview connection was refused; the browser could not observe its error page under the URL policy. No browser security workaround was used.
- The public-site scope excludes authenticated CRM/client functional certification. No live forms, messages or transactions were sent by these checks.
- Hostinger is signed out. Google lists Amit Ray and SwaggerProgrammer. Automatic approval review rejected selecting SwaggerProgrammer because explicit account choice was missing. Do not retry or use another account without that clarification.
- No fresh hosting backup, upload or production publication has been performed for this candidate. Existing GitHub/Azure workflow success and live delivery are not claimed.

## Release and rollback

1. Resolve the Hostinger account choice and complete sign-in.
2. Publish a review copy of the tested frontend artifact and check service scope panel, service disclosure by keyboard, mobile menu Close, quick-navigation category buttons, FAQ expansion, form contrast and chat staying closed. Check 320/390/768/1024/1440px; keyboard focus and reduced motion; include pricing, contact, blog, industry, city and tool routes.
3. Create a current hosting backup. Upload only the static frontend export; preserve API/backend, uploads, server routing, credentials and old immutable assets. Do not switch to the old hPanel fix-lock branch or overwrite the backend to force a release.
4. Verify actual live HTML, stylesheet/script assets, primary audit/contact links, sitemap and API health after publication. Record exact artifact hash and release time.
5. If acceptance fails, restore the prior scoped frontend artifact from the new backup. Keep API/backend and uploads intact, recheck key routes and forms, and revert the source change before the next release if needed.
