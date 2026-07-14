# TechGeekStudio — Activation Runbook

Everything below was **built and shipped in code** but stays dormant until you add credentials / submit to the platforms. Work top-to-bottom; each step says exactly what to paste and where. Nothing here requires a developer — it's all dashboard clicks + two server commands.

> Legend: 🟢 = highest ROI, do first · ⏱ = rough time

---

## 1. 🟢 Google Search Console — submit the sitemap (⏱ 5 min)
The site, schema, and sitemap already exist; Google just needs the sitemap pointer.
1. Go to **search.google.com/search-console** → select (or add) the `techgeekstudio.com` property.
2. Left nav → **Sitemaps** → enter `sitemap.xml` → **Submit**.
3. (Optional) **URL Inspection** → paste the homepage → **Request indexing**.
- Full sitemap URL: `https://techgeekstudio.com/sitemap.xml`

## 1b. 🟢 Reclaim the index from the old WordPress site (⏱ 30 min setup, then 5 min/week)
This is almost certainly the **single biggest reason the site isn't getting leads**: Google may still be indexing the *old WordPress pages*, so the new site's authority is split/hidden. No code change fixes this — it's a GSC operation. The migration plumbing is already done for you (see the reassurance box), so this is just diagnosis + nudging.

**A. Diagnose (what does Google actually have?)**
1. In Google, search `site:techgeekstudio.com` — skim the results. Old-looking URLs (e.g. `/seo-services`, `/blogs/...`, `/?p=123`, `/category/...`) = stale WordPress index still present.
2. In GSC → **Indexing → Pages**: read "Why pages aren't indexed." Note counts for *Page with redirect*, *Duplicate*, *Crawled – not indexed*, *Not found (404)*.
3. In GSC → **URL Inspection**: paste 2–3 top money pages (`/`, `/services/seo/`, `/services/ppc/`) and confirm each says "URL is on Google" with the **canonical = the trailing-slash URL**. If not indexed → **Request indexing**.

**✅ Already handled in code (don't redo):** every old WordPress URL 301-redirects to its new equivalent (verified live: `/seo-services`→`/services/seo/`, `/blogs/x`→`/blog/x/`, `/category/*`→`/blog/`, `?p=`→`/`, `www`→non-www, `http`→`https`), the sitemap lists all 339 canonical trailing-slash URLs, `robots.txt` allows crawling, and `/blog` + `/portfolio` now render their content server-side so Google can see it. You do **not** need to add redirects or edit files.

**B. Reclaim (nudge Google — do once, then monitor)**
1. GSC → **Sitemaps** → confirm `sitemap.xml` shows "Success" with ~339 discovered URLs (resubmit if it's older than these changes).
2. GSC → **URL Inspection → Request indexing** for your ~10 priority pages: `/`, `/services/seo/`, `/services/ppc/`, `/services/web-design/`, `/pricing/`, `/contact/`, `/portfolio/`, `/blog/`, and your 2 top city pages (e.g. `/locations/mumbai/`, `/services/seo/mumbai/`). (GSC limits manual requests/day — spread over 2 days if needed.)
3. **Do NOT use the Removals tool on old WordPress URLs.** They 301 to new pages, so Google transfers their ranking equity automatically — removing them throws that away. Only "remove" genuinely dead duplicates that return 404/410.

**C. Monitor (5 min/week for ~6–8 weeks)**
- GSC → **Pages**: *Page with redirect* should climb (old URLs collapsing into 301s) while *Indexed* pages rise toward ~339. *Duplicate/Crawled-not-indexed* should shrink.
- **Timeline: reindexing takes weeks, not days.** Don't resubmit the sitemap repeatedly or re-request the same URLs daily — it doesn't speed anything up. Check weekly; expect the old→new transition to mostly settle within ~2 months.

## 2. 🟢 Verify the production cron (email automation + SEO agents) (⏱ 10 min)
Without this, none of the automation (lead nurture, follow-ups, blog autopilot) runs.
1. hPanel → **Cron Jobs** → ensure this exists (every minute):
   `* * * * * cd /home/u604181275/domains/techgeekstudio.com/public_html/api && php artisan schedule:run >> /dev/null 2>&1`
2. Test mail sending: on the server run `php artisan mail:test you@youremail.com` → expect an inbox/spam delivery. If it errors, fix the `MAIL_*` values it names.

## 3. 🟢 Google Business Profile (⏱ 20 min)
1. **business.google.com** → create/claim the TechGeekStudio profile (**Delhi** — must match the Facebook Page address: E-23, Harijan Basti, Delhi 110096; if you don't serve walk-in customers there, set it up as a **service-area business** and hide the street address).
2. Complete: category (Marketing agency), services, hours, photos, description.
3. Add the website URL and start collecting reviews (Task #12).

---

## 4. Frontend pixels & CAPTCHA — add as GitHub repo secrets, then redeploy
These are `NEXT_PUBLIC_*` → **compiled into the static build**, so they go in **GitHub → repo → Settings → Secrets and variables → Actions → New repository secret**. After adding, trigger a deploy (Actions tab → "Run workflow", or push any commit).

| Secret name | Where to get it |
|---|---|
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | dash.cloudflare.com → Turnstile → Add site (`techgeekstudio.com`) |
| `NEXT_PUBLIC_META_PIXEL_ID` | business.facebook.com → Events Manager → your Pixel |
| `NEXT_PUBLIC_GOOGLE_ADS_ID` | ads.google.com → Goals → Conversions → Tag setup (`AW-XXXXXXXXX`) |
| `NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL` | same screen — the `send_to` value (`AW-XXXXXXXXX/label`) |
| `NEXT_PUBLIC_LINKEDIN_PARTNER_ID` | linkedin.com/campaignmanager → Account Assets → Insight Tag |
| `NEXT_PUBLIC_LINKEDIN_CONVERSION_ID` | (optional) a specific LinkedIn conversion id |

The workflow already wires all of these — unset = the tag stays off, so add only the ones you use.

---

## 5. Backend secrets — add via Dashboard → API Keys (writes to server `.env`)
No file editing needed; the admin screen has a field for each.

**Marketing & Tracking**
- `META_PIXEL_ID` (same value as the frontend pixel id)
- `META_CAPI_TOKEN` — Events Manager → Settings → Conversions API → Generate access token

**Payments — Razorpay** (INR)
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` — dashboard.razorpay.com → Settings → API Keys
- `RAZORPAY_WEBHOOK_SECRET` — when you create the webhook (step 7)

**Payments — Stripe** (international)
- `STRIPE_SECRET_KEY` — dashboard.stripe.com → Developers → API keys
- `STRIPE_WEBHOOK_SECRET` — when you create the webhook (step 7)

**Security**
- `TURNSTILE_SECRET_KEY` — the secret half of the Cloudflare Turnstile key from step 4

> Start with **test-mode** payment keys until you've done one end-to-end test.

---

## 6. Deploy the backend (⏱ 5 min)
After adding backend secrets:
```
python deploy_backend.py        # SFTP-push PHP changes to /api
php artisan migrate             # on the server — creates the `payments` table
php artisan config:cache        # refresh cached config with new keys
```

## 7. Register payment webhooks (⏱ 10 min)
- **Razorpay** → dashboard.razorpay.com → Settings → Webhooks → Add:
  URL `https://techgeekstudio.com/api/payments/webhook/razorpay` · events: `payment.captured`, `order.paid` · set the secret = `RAZORPAY_WEBHOOK_SECRET` you saved.
- **Stripe** → dashboard.stripe.com → Developers → Webhooks → Add endpoint:
  URL `https://techgeekstudio.com/api/payments/webhook/stripe` · event: `checkout.session.completed` · copy the signing secret into `STRIPE_WEBHOOK_SECRET`.

## 8. End-to-end test (⏱ 15 min)
- **Payments:** open `/checkout?amount=1` → pay ₹1 with a test card → confirm the success page, the admin "payment received" email, and a row in **Dashboard → Payments**.
- **Pixels/CAPI:** Meta Events Manager → **Test Events**; Google Ads / LinkedIn → conversion diagnostics.
- **Lead magnets** (already live, no keys needed): submit `/free-seo-checklist` and `/free-ppc-budget-template` → confirm the lead lands in **Dashboard → Leads** and the welcome email sends.

---

## 9. Off-page / ongoing (no code — your team)
- **Backlinks:** follow `IMPLEMENTATION_GUIDES/03_LINK_BUILDING_90DAY_STRATEGY.md` (HARO, guest posts, directories, client links).
- **Bing Webmaster:** bing.com/webmasters → add site → import from GSC.
- **Blog cadence:** the `seo:autopilot` agent auto-publishes once the cron (step 2) is live.
- **Reviews:** drive Google reviews via the GBP from step 3.

---

### Quick reference — what's already live with zero setup
✅ SEO checklist + PPC calculator lead magnets · ✅ 8 industry + 16 location pages · ✅ all 14 service pages at 2,500+ words · ✅ schema, sitemap, robots · ✅ trimmed title tags · ✅ lead capture + nurture/follow-up agents (once cron is on).
