# Studio redesign: release checklist

Scope: the public marketing site first release from the December 2026 brief. Existing routes, public logo, canonical metadata and lead endpoints remain in place. This branch is a review build, not approval to release any new client proof.

| Recommendation | Change in this branch | Still required before promotion |
|---|---|---|
| Baseline | Record the source commit and current entry paths; compare the actual current and proposed static exports at phone, tablet and desktop widths. | Export first-party aggregate traffic mix, Search Console pages, CRM-enquiry counts, and available field Web Vitals. Agree what makes an enquiry qualified before comparing conversion rates. |
| Home and navigation | Work-first split hero and three real gallery entries already published on the site; distinct project, audit and pricing destinations; quieter nav/footer and three capability paths. Current brand files are unchanged. | Confirm the featured cover may appear at hero prominence. Existing gallery materials do not establish fresh rights or a campaign outcome. |
| Work and case studies | Default to existing websites; label fictional methodologies and preserve detail URLs; include index filters, empty state, and project-context links. Two proposed case-study records are internal and not published. | Obtain client permission, verify the scope and asset ownership, and add approved evidence date. Only include metrics with verified value, baseline, window and attribution. Do not publish the candidates until these checks pass. |
| Contact and assistance | Clear project action and acknowledgement, mobile-first form, on-demand assistance, unchanged contact backend. Website/brief optional; validation, submission guards and retry handling. | Verify a synthetic staging enquiry lands exactly once in the intended CRM/inbox. Agree a human response window before making a public promise. Compare opt-out, abuse and delivery outcomes. |
| Measurement | Existing conversion events remain in place; the new view/start/success/error, Work open and audit start events use bounded non-personal fields. | Check dashboards and analytics debug events, deduplicate against acceptance/CRM records and review existing ad vendor tags separately. Do not include form contents, phone, email or entered URLs in new analytics events. |
| Visual system and extension | Shared typography, spacing, primary/secondary/link styling and focus states for first-release public routes. Existing Services, About, Pricing and Insights content and URLs are retained. | Review the homepage, Work and Contact as one experience, then extend the approved patterns to Services, About, Pricing and Insights. Use genuine team imagery if the owner provides it; otherwise keep the factual founder introduction. |
| QA | Regression checks can be run on a local exported preview with synthetic API responses. | Real staging delivery; representative buyer walkthroughs; current device Safari and Chrome; Firefox; keyboard, screen reader, 200% zoom and WCAG 2.2 AA review; route, redirect and indexability crawl; production field comparison. Lab tests are not field CWV. |

## Five walkthroughs for preview review

1. Find the right capability on a phone and follow it to an existing service page.
2. Open the featured project's entry without confusing it with an illustrative example.
3. Filter Work by industry and service; recover when no projects match and reach Contact with the correct project context.
4. Reach the instant audit without starting a project enquiry or implying a staff response.
5. Submit a synthetic staged enquiry once, verify CRM/inbox acceptance, exercise validation and failure, then retry successfully.

## Rollout and rollback

- Record the current healthy production revision and the preview SHA. Compare response headers, canonicals, redirects, sitemap and public routes before promotion.
- Promote only after proof permission and staging-delivery gates pass. Don't replace or route around the current Laravel integration.
- After release, verify the rendered homepage, Work, Contact, mobile navigation and one synthetic delivery through the agreed test contract. Check GA debug events for omissions or duplicates.
- If delivery fails, navigation blocks an important path, or SEO metadata regresses, revert the redesign commit and redeploy the prior healthy revision through the usual workflow. Confirm the previous form path is healthy before reopening evaluation.
- Track qualified enquiries per 100 sessions, accepted enquiries per 100 starts, and Work-to-Contact click-through, broken out by device. Compare field p75 only after sufficient data: LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1.
