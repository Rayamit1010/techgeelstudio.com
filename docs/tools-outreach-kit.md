# Tools outreach kit — putting the calculators to work

**Why:** six calculators and two scorecards drew **5 search impressions in 90
days** ([growth review](growth-review-2026-09.md)). Waiting for search to find
them won't work on a site with six backlinks. Their value is as something other
people choose to share, link to or embed.

**Rule:** anything that sends a message or posts under the business's name
needs owner approval first. Nothing here is automated.

---

## 1. What we have to offer

| Tool | Best audience | Link |
|---|---|---|
| Marketing ROI Calculator | founders, marketing managers, finance-minded owners | /tools/marketing-roi-calculator/ |
| Website Cost Calculator | anyone about to commission a site; web design blogs | /tools/website-cost-calculator/ |
| SEO ROI Calculator | owners deciding whether SEO is worth it | /tools/seo-roi-calculator/ |
| Cost Per Lead Calculator | anyone running paid ads | /tools/cost-per-lead-calculator/ |
| Ad Budget Split Calculator | Google vs Meta budget decisions | /tools/ad-budget-calculator/ |
| AI Automation Savings Calculator | ops-heavy small businesses | /tools/ai-agent-savings-calculator/ |
| Google Ads audit scorecard | account owners who suspect waste | /free-google-ads-audit/ |
| Local SEO audit scorecard | clinics, salons, shops, service businesses | /free-local-seo-audit/ |

**Every calculator is embeddable.** Each tool page has a "Use this calculator on
your own site" block with a one-line iframe. The frame carries a credit link
back to us — that link is the whole point. The frame is `noindex` so it never
competes with the tool page, and it posts its height (`tgs-embed-height`) so
hosts can size it. Default heights are measured, not guessed.

---

## 2. Where to take them, in order of effort

1. **Resource pages.** Many sites keep "useful tools for small business" or
   "marketing resources" pages — business associations, co-working spaces,
   incubators, chambers of commerce, university entrepreneurship cells. They are
   the most natural home for a free calculator, and they link out by design.
   Find them with searches like `"small business resources" india`,
   `startup toolkit india`, `"marketing resources" intitle:resources`.
2. **Partners and clients.** Web designers, accountants, business coaches and
   our own clients can embed a calculator that helps *their* customers. Offer to
   restyle the embed to match their site — an hour's work, and the most likely
   route to a live embed.
3. **Communities, answering real questions.** When someone asks "how much
   should a website cost?" or "is SEO worth it for a clinic?", answer properly
   and link the calculator as the way to run their own numbers. Never drop a
   link without an answer.
4. **Tool and startup directories** such as Product Hunt, AlternativeTo and
   SaaSHub. Read each site's current submission rules first — several restrict
   what counts as a product, and some don't accept agencies listing
   lead-generation tools.
5. **Our own channels.** The Facebook page and the social autopilot can feature
   one tool a week with a single worked example ("a clinic spending ₹40,000 a
   month on ads needs…").

---

## 3. Templates

Under 120 words. One ask. Disclose we're an agency.

### A. Resource page owner

> Subject: A free calculator for your small business resources page
>
> Hi [name],
>
> I saw your [page name] page — it's a genuinely useful list. We built a free
> [tool] that [one line on what it answers], with no signup and nothing stored:
> [URL]
>
> If it fits, it might be worth adding. There's also an embed code on the page
> if you'd rather show it directly. Either way, thanks for keeping the list up.
>
> — Amit Ray, Founder & CEO, TechGeekStudio (a digital marketing agency in Delhi)

### B. Partner or client, offering the embed

> Hi [name] — your customers probably ask you about [website cost / marketing
> ROI] more than they ask us. Would a calculator on your site help? It's free,
> runs in the page, and we'll restyle it to match your brand at no charge. It
> carries a small credit line to us; that's the only condition.

### C. Community answer

> Answer the question first, in full. Then:
> "If you want to run your own numbers, this calculator does the maths:
> [URL] (I work at the agency that built it — it's free and asks for nothing)."

---

## 4. What to measure

- **Embeds live:** referrals carrying `utm_source=embed` in GA4 (every credit
  link has it).
- **Calculator use:** GA4 event `calculator_use`, by `event_label`.
- **Leads from tools:** `generate_lead` with a tool source
  (`website_cost_calculator`, `google_ads_audit`, `local_seo_audit`).
- **Links:** Search Console → Links → Top linking sites, monthly.

**Target for the quarter:** five live embeds or resource-page links. Small on
purpose — each one is a relationship, not a submission.
