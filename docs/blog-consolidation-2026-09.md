# Blog consolidation — September 2026

## Why

151 published posts earned **232 impressions and 1 click** in the 90 days to
2026-09-14; 99 of them had no impressions at all. The cause was visible in the
titles: the autopilot generated keyword permutations of the same article, most
of them in June and July 2026. 47 posts (31% of the blog) were about app
development, for an agency whose main business is SEO and ads.

`blog:consolidate-duplicates` had already pointed 57 posts at pillars with
`rel=canonical` in an earlier pass. A canonical is only a hint: the thin pages
stayed published, kept competing for the same query and kept diluting the site.

## What was done

`php artisan blog:prune-duplicates --impressions=<gsc.json> --keep-impressions=10`

- Clusters posts with `KeywordSimilarity` (the same definition the autopilot
  uses to avoid publishing a rephrase).
- Picks the pillar per cluster: most impressions, then most words, then oldest.
- **Unpublishes** the rest (`status` → draft, `pruned_at` set, `canonical_url`
  pointed at the pillar). Nothing is deleted.
- Emits the 301 map, added to `frontend/public/.htaccess`.

Result: **43 posts pruned onto 21 pillars. 151 → 108 published.** The largest
cluster was 20 posts on "mobile app development company india" variants.

Every pruned URL 301s to its pillar, so links and any accrued authority carry
over.

## Reversing it

```
php artisan blog:prune-duplicates --restore     # republishes exactly these 43
```
then remove the "Pruned duplicate blog posts" block from
`frontend/public/.htaccess` and rebuild.

## Stopping the cause

The autopilot was publishing **2 posts a day**. `seo_autopilot_configs` now has
a `publish_days` column (ISO weekday numbers); the daily phase skips any day not
listed. Set to Tuesday and Thursday with `blogs_per_day = 1`, i.e. **2 posts a
week** instead of 14, as the September review recommended.

## What this does not fix

The 108 remaining posts are still mostly generated, ~1,000–2,000 words, with no
original data or screenshots. The next pass should improve the pillars rather
than add more posts: real examples, real numbers, and internal links to the
services they support.

## Pass 3 — invented claims (18 Sept 2026)

After the fallback-template purge (48 posts, commit 2e2a67f), the remaining
posts were read for claims the business cannot back. **96 → 30 live posts.**

**Unpublished and 301'd (18 posts):** ids 10, 11, 88, 91, 94, 98, 100, 101,
105, 106, 108, 110, 113, 115, 166, 167, 182 (duplicates, or built on invented
case studies and results for named companies), plus **178** ("Microsoft Clarity
pricing… hidden costs"). Its premise is false: Clarity does not bill an Azure
storage account. Its three "case studies" were invented. Rules are in the
"Fabricated or duplicate posts" block of `frontend/public/.htaccess`.

**Edited in place (sentence level):**
- "We've worked with over 500 Indian businesses" (3 posts): the same over-claim
  removed from the homepage in July.
- "Our team has launched over 200 ecommerce sites". Now points to /portfolio/.
- Invented author voices: "With over 10 years of experience… I", "the author's
  10+ years". Removed.
- A speed test that was never run ("We ran Lighthouse tests…" with FCP/TBT
  figures). Replaced with how to compare platforms yourself.
- Unsourced statistics: "78% of Indian users are mobile-first", "cuts
  development time by 30%", "waste 30% of spend", and about 60 more across 21
  posts. Either removed or softened to what is actually known.
- BrightEdge 53% kept. It is real; the year (2019) was added.
- Two "free audit" calls-to-action linked to `#` and promised PDFs nobody
  produces. They now point to /free-website-audit/ and /free-google-ads-audit/.

**Backups** (production `storage/app/`): `blog-claims-backup-20260918-*.json`,
`blog-claims2-backup-*`, `blog-claims3-backup-*`, `blog-cta-backup-*`,
`blog-189-backup-*`. Each holds the original content, per post id.

**Rule for anything the autopilot writes from now on:** no first-person
experience, client counts, tests or results unless they are on /portfolio/.
The generator's prompts already say this. These posts pre-date that.

## Pass 4: internal links and a second template (19 Sept 2026)

**Search reality (Search Console, 90 days): 4 impressions across all 30 posts, 0 clicks.** Existing traffic can't set priorities here, so the pass targets what a reader needs next.

- **Contextual internal links:** up to 4 per post, added only where the anchor phrase already appears in body text, pointing to the matching service page, calculator or guide. Never in headings, tables or FAQs. 24 posts updated; script `improve/linker.py` (scratchpad).
- **Self-links removed:** 7 posts linked to themselves.
- **Second template found and removed:** posts 22 (Shopify vs WooCommerce), 24 (AI agent company USA) and 25 (Noida agency) shared one body, "Step 1: Audit Your Current Position… Step 7", with the title keyword swapped in. None of them discussed its topic. Unpublished and 301'd to post 190, /services/ai-agents/ and /locations/noida/.
- **Post 180 merged:** 502 words, redirected into its twin post 114 (best India app developers).
- 9 older redirects that would have chained through these posts now point straight to their final targets. 153 blog rules, 0 chains.

**26 posts live.** Backup: `storage/app/blog-links-backup-20260919-*.json`.
