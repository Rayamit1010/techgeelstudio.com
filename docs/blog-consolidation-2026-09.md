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
