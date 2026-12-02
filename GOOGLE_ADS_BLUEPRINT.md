# Google Ads — Launch-Ready Blueprint

**Tailored to:** ₹1,000–5,000/month · Web Design · Mumbai only · (new account)
**Goal:** Maximum qualified web-design leads from a tiny budget, zero wasted clicks.

> ⚠️ **Reality check.** At ₹1k–5k/mo with Mumbai web-design CPCs (~₹40–120/click),
> expect ~10–100 clicks/month → realistically **0–5 leads/month**. This is a *test*,
> not a firehose. **Put the whole budget on ONE tight ad group.** Don't spread it.
> Do NOT launch until conversion tracking (below) is live — otherwise you're blind.

---

## 0. Your steps (I can't do these — account creation + payment + final launch)
1. Create the account at **ads.google.com** → skip "Smart mode", switch to **Expert mode** (bottom link "Switch to Expert Mode" — critical; Smart mode gives you no control).
2. Add billing (UPI/card). Set the account to **Manual payments** if you want a hard spend cap.
3. Build the campaign below, **leave it PAUSED**, then launch when ready.

---

## 1. Campaign settings
| Setting | Value |
|---|---|
| Campaign type | **Search** only |
| Networks | **Uncheck** "Search partners" AND "Display network" (both waste budget) |
| Goal | Leads → **Website visits** (or "Phone calls" if calls matter most) |
| Locations | **Mumbai** (city) + ~15 km radius. Set **"Presence: people in your locations"** (NOT "interest") — avoids out-of-city clicks |
| Languages | English + Hindi |
| Budget | ₹5,000/mo → **₹165/day** · ₹1,000/mo → **₹33/day** (Google may spend up to 2× on a given day, averages out monthly) |
| Bidding | Start **Manual CPC** (full control at tiny budget). Max CPC bid ≈ **₹50**. Switch to **Maximize Conversions** only after ~15–30 tracked conversions |
| Ad schedule | **9:00–21:00** daily (don't pay for 2am clicks no one answers). Bid −20% after 8pm |
| Ad rotation | "Do not optimize — rotate evenly" for the first 2 weeks, then switch to optimize |

---

## 2. Ad group: "Web Design – Mumbai" (just ONE ad group)

### Keywords (start with these ~10, phrase + exact only — NO broad match)
```
[web design company mumbai]
[website design company in mumbai]
[web development company mumbai]
[hire web designer mumbai]
"web design mumbai"
"website design mumbai"
"website designer mumbai"
"web designing company mumbai"
"small business website mumbai"
"ecommerce website design mumbai"
```
> Exact match `[...]` = tightest (only that query). Phrase `"..."` = that phrase within a query.
> **Never** use broad match on this budget — it burns money on junk.

### Negative keywords (add ALL of these before launch — they block wasted spend)
```
free, jobs, job, vacancy, salary, intern, internship, course, courses, class,
training, tutorial, learn, how to, diy, template, templates, theme, themes,
plugin, wordpress theme, wix, godaddy, shopify theme, logo, images, examples,
ideas, sample, meaning, definition, freelance, freelancer, work from home,
software download, crack
```

---

## 3. Ad copy — 1 Responsive Search Ad (honest; no fabricated metrics)

**Headlines** (paste as many as apply — Google mixes them):
```
Web Design Company in Mumbai
Custom Websites Built to Convert
Mumbai Web Designers
Websites for Mumbai Businesses
Get a Website That Wins Clients
Fast, Modern Website Design
Responsive, SEO-Ready Websites
Free Website Consultation
From Design to Launch, Done Right
Book a Free Strategy Call
Clear Pricing, On-Time Delivery
Your Mumbai Web Design Partner
Get a Quote in 24 Hours
Websites That Load Fast
Conversion-Focused Web Design
```
**Descriptions** (up to 4):
```
Custom, mobile-first websites designed to turn Mumbai visitors into customers. Free consultation.
Fast, SEO-ready web design for Mumbai businesses. Clear pricing, on-time delivery.
From landing pages to full sites — design that actually grows your business.
Talk to a web design team that serves Mumbai. Free strategy call, no obligation.
```
> ✅ Pin **"Web Design Company in Mumbai"** to Headline position 1 (keeps the city + keyword always visible → higher Quality Score → lower CPC).
> ⚠️ Only keep claims that are TRUE for you (e.g. "free consultation", "24-hour quote"). Edit any that aren't.
>
> 🚩 **"Mumbai-based" was removed — it is false.** The business is in **Delhi**
> (E-23, Harijan Basti, Delhi 110096); the Mumbai NAP was a sitewide error
> corrected in commit 240a485. Claiming a Mumbai base in an ad is a
> misrepresentation, and Google can disapprove ads whose location claims do not
> match the advertiser. "Serves Mumbai" is true and carries the same intent.
>
> 🚩 **Decide the target city before spending anything.** Advertising into Mumbai
> from Delhi is a legitimate choice, but it is the weaker one here: there is no
> Google Business Profile, no reviews, and no local proof in that city, all of
> which drag on Quality Score and conversion rate. Delhi is where the address,
> the schema and any future GBP actually are. If you switch, every keyword,
> headline and the landing page below need the city swapped too — the Delhi
> equivalent is /services/web-design/delhi/.

---

## 4. Landing page (this matters as much as the ad)
- **Send all clicks to:** `https://techgeekstudio.com/services/web-design/mumbai/`
  (the Mumbai-specific web-design page — local intent match = higher Quality Score + conversion rate)
- Fallback if that underperforms: `https://techgeekstudio.com/services/web-design/`
- **Do NOT** send ads to the homepage — generic pages convert far worse for paid traffic.

---

## 5. Assets / extensions (free, and they lift CTR a lot — add all)
- **Sitelinks (4):** "Our Work" → /portfolio/ · "Pricing" → /pricing/ · "Free Audit" → /free-audit/ · "Contact" → /contact/
- **Callouts:** Custom Design · Mobile-First · SEO-Ready · Fast Delivery · Free Consultation
- **Call asset:** +91-93542-23369 (your number from the site)
- **Structured snippet:** Services → Web Design, E-commerce, Landing Pages, Redesign
- **Location asset:** link your Google Business Profile once created

---

## 6. ⚠️ Conversion tracking — DO THIS BEFORE SPENDING (non-negotiable)
Without it you can't tell which clicks become leads, and can't optimize.
1. GA4 is already live on the site (`G-2EWTKRB03K`). In Google Ads → **Tools → Conversions → New → Import → Google Analytics 4** → import the **contact-form submit** + **WhatsApp/call click** events.
2. OR add a Google Ads conversion tag that fires on the contact form "thank you" state.
3. Mark the **form submission** as the **Primary** conversion. Everything else = Secondary.

---

## 7. First 30 days — what to actually do
- **Week 1:** Launch paused → review → enable. Check the **Search Terms report** every 2 days; add any junk queries as negatives.
- **Week 2:** Pause keywords with 0 conversions after 40+ clicks. Push budget to what converts.
- **Week 3–4:** Once you have ~15–30 conversions, switch bidding to **Maximize Conversions**.
- **Ongoing:** One new negative keyword list every week is the highest-ROI habit at this budget.

**Honest expectation:** treat month 1 as buying *data*, not profit. If even 1–2 real leads come in from ₹5k, the funnel works and you scale. If zero after clean targeting, web-design PPC may be too competitive for this budget — pivot to a cheaper long-tail service or local SEO instead.
