# Service × City Pages Review (September 2026)

Week 8 of the growth plan: should the 72 programmatic service × city pages (8 services × 9 India cities, `app/services/[service]/[city]`) stay, change or go?

## Data used

- Google Search Console, page dimension, **14 June – 12 September 2026** (90 days), pulled through the backend's `SearchConsoleService`.
- Lead attribution: leads have recorded their channel and landing page only since **14 September 2026**, and production has **no real leads yet**, so there is no lead or revenue data per page to judge by. The plan assumed 8 weeks of attributed data; it doesn't exist yet.

## What Search Console shows

| Page group | Pages with impressions | Clicks | Impressions | Typical position |
|---|---|---|---|---|
| Service × city (all, incl. retired overseas and slash/no-slash duplicates) | 89 URLs | **0** | 1,243 | 70–100 |
| Service pages | 11 | 0 | 98 | 5–50 (few impressions) |
| Location hubs | 5 | 0 | 20 | 6–57 |
| Industry pages | 4 | 0 | 20 | 4–15 |
| Blog | 57 | 1 | 231 | mostly 20–90 |
| Home, about, portfolio, contact, other | 25 | 10 | 286 | home 26.5 |

**India service × city pairs with any impressions in 90 days** (slash and no-slash URLs combined): about 35 of the 72.

| Service | Cities with impressions |
|---|---|
| SEO | Hyderabad, Mumbai, Bangalore, Kolkata, Ahmedabad, Chennai |
| PPC | Kolkata, Pune, Hyderabad, Bangalore, Chennai |
| Social media | Ahmedabad |
| Web design | none |
| Content marketing | Kolkata, Hyderabad, Noida |
| Shopify | Hyderabad, Mumbai, Delhi, Bangalore, Noida, Kolkata |
| App development | Kolkata, Noida, Hyderabad, Ahmedabad, Delhi, Chennai, Mumbai |
| Graphic design | Bangalore, Noida, Chennai, Hyderabad, Mumbai, Ahmedabad, Delhi |

Most of the impressions went to the **overseas pages retired on 2026-08-23** (Singapore, London, Toronto, Sydney, Dubai, Frankfurt, New York). Those URLs now 301 to their parent service page, and no-slash URLs 301 to the slash version (checked 2026-09-15), so the duplicates in the report are historical.

## Reading

1. **No city page earns traffic.** Zero clicks at positions 70–100 means Google sees them, but not as a good answer for competitive "service + city" searches. The same is true of the site overall: one blog click in 90 days.
2. **The bottleneck is authority, not page count.** The site has almost no external links (6 in July, none editorial). More or fewer thin city pages won't change rankings much until that improves.
3. **There's no evidence yet that any city page hurts.** Nothing suggests these pages are harming the rest of the site, and removing pages that are indexed and seen for some queries loses the only signal we have.

## Decision

- **Keep all 72 India pages for now.** Don't delete or noindex on one quarter of zero-click data.
- **Week 9 (local depth)** uses this rule, re-run on fresh Search Console data at that point:
  - **Consolidate** a service × city pair (noindex and point internal links at the city hub or service page) if it had **zero impressions** in the latest 90 days *and* the city hub itself shows no demand for that service.
  - **Deepen** pairs that have impressions and are in the priority markets (Delhi, Noida, Gurugram hub) with genuinely local content: local proof, area-specific FAQs and the service's published pricing.
  - Web design × city pairs are the first consolidation candidates: no impressions in any India city, and web design now has separate design, development and WordPress pages to rank instead.
- **Re-run with lead data from week 13.** From 14 September every lead records its landing page and channel; the week 13 review should add leads and qualified leads per page to this table.

## How to re-run

Upload `docs/gsc-pages-report.php.txt` as a PHP script and run it on production with the scratch runner, or use:

```php
$gsc = app(\App\Services\SearchConsoleService::class);
$rows = $gsc->searchAnalytics(now()->subDays(93)->toDateString(), now()->subDays(3)->toDateString(), ['page'], 5000);
```

Group rows by path pattern `^/services/[^/]+/[^/]+/?$` and sum clicks and impressions per service × city.
