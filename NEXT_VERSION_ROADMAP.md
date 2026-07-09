# TechGeekStudio — v2 Roadmap (DRAFT)

> Status: draft for review. Scope = the next major iteration after the current production build.
> Baseline date: 2026-06. Author: engineering. Nothing here is committed work — it's a prioritized plan to react to.

---

## 0. Where v1 stands (baseline — already live & verified)

| Area | State |
|---|---|
| Stack | Next.js 16 static export (frontend) + Laravel 11 API (backend), Hostinger |
| Content | 14 service pages (2,500+ words), 8 industry pages, 16 location pages, 25+ blogs |
| Lead gen | 2 lead magnets live (SEO checklist PDF, PPC budget calculator); lead capture → `/api/leads` |
| Automation | 30-agent framework: lead nurture, D+1→D+30 follow-up, SEO autopilot, blog autopilot |
| Commerce | Razorpay + Stripe one-time checkout + dashboard Payments view (built, awaiting keys) |
| Tracking | GA4 live; Meta CAPI + Pixel + Google Ads + LinkedIn wired (awaiting keys) |
| Quality | Lighthouse **100 / 100 / 100** (SEO / Best Practices / Accessibility), fail-safe APIs, responsive, 0 console errors |

**v1 is healthy. v2 is about growth surface, conversion, and turning the agency site into a product.**

---

## 1. v2 themes

1. **Programmatic SEO at scale** — multiply ranking surface from dozens of pages to thousands of long-tail targets.
2. **Conversion engine** — turn the now-solid traffic foundation into measurably more booked calls.
3. **From site → product** — a real client portal + self-serve onboarding on top of the existing dashboard/payments.
4. **AI as a differentiator** — ship the "AI-powered" brand promise as actual user-facing tools.
5. **Trust & hardening** — security debt, reviews, E-E-A-T.

---

## 2. Prioritized backlog

Legend — Impact / Effort: **H**igh / **M**edium / **L**ow.

> **✅ Shipped this cycle (June 2026):** native email marketing platform (subscribe/unsubscribe, weekly AI digest, open/click + unique tracking, re-engagement/sunset agent, subscriber dashboard) · programmatic SEO engine (**128** service×city pages) · AI Website Audit tool (SSRF-hardened) · site-wide responsive padding pass. Rows below marked ✅ are done.

### P0 — do first (high impact, mostly unblocks existing work)
| # | Item | Impact | Effort | Notes |
|---|---|---|---|---|
| 1 | **Activate the integrations** (GSC sitemap, prod cron, Turnstile/pixels/CAPI/payment keys) | H | L | All code is shipped; see `ACTIVATION_RUNBOOK.md`. Nothing else matters until traffic is crawled + conversions tracked. |
| 2 | **Rotate the hardcoded SFTP password** out of `deploy_backend.py` → env/secret | H | L | Security debt found in the audit. Credentials in git. |
| 3 | **Google Business Profile + reviews loop** | H | M | Local SEO + trust; ties into the 16 location pages. |

### P1 — growth surface (the big SEO bet)
| # | Item | Impact | Effort | Notes |
|---|---|---|---|---|
| 4 | ✅ **Programmatic service × location pages** (`/services/seo/mumbai`, …) | H | H | **DONE** — 8 services × 16 cities = 128 pages live via a data+template engine. Scales further by adding services/cities. |
| 5 | 🟡 **Content hub / pillar clusters** | H | M | **STARTED** — `/guides` hub + 10 educational pillar guides live (interlinked, top-of-funnel). Add more guides to deepen clusters. |
| 6 | **`hreflang` + region targeting** for international location pages (Dubai/NY/London/etc.) | M | M | These pages exist but lack region signals. |
| 7 | 🟡 **Lead magnet #3–#5** (ROI Calculator, Content Calendar, …) | M | M | Audit tool shipped (#11). 2 more would add entry points. |

### P2 — conversion & product
| # | Item | Impact | Effort | Notes |
|---|---|---|---|---|
| 8 | ✅ **A/B testing framework** (hero, CTAs, pricing) | H | M | **DONE** — flag-based engine + 3 live experiments (hero, pricing, global CTA), results to GA4. See `EXPERIMENTS.md`. |
| 9 | ✅ **Client portal** | H | H | **LIVE** — `/portal`: scoped invoices, project status, overview + **documents/reports** (private storage, scoped download). Admin `/dashboard/clients` to provision accounts + upload docs. Bidirectional admin/client token isolation. |
| 10 | **Self-serve onboarding** — connect the (built) payments to an intake → kickoff flow | M | M | Decide first: deposit vs first-month vs proposal (see Open Questions). |
| 11 | ✅ **Live "AI Website Audit" tool** — paste a URL → on-page report → gated full report | H | M | **DONE** — live at `/free-website-audit`, SSRF-hardened, lead-gated. |
| 12 | **Booking / calendar integration** (Cal.com / Google Calendar) on CTAs | M | L | Reduce "contact form → email → schedule" friction to one step. |

### P3 — polish & platform
| # | Item | Impact | Effort | Notes |
|---|---|---|---|---|
| 13 | Chatbot v2 — lead scoring + booking + handoff | M | M | Chatbot works; add qualification + calendar. |
| 14 | ✅ Newsletter + lifecycle email | M | M | **DONE** — full native email platform (digest, tracking, re-engagement, subscriber dashboard). |
| 15 | Image CDN / next-gen formats audit, edge caching | L | M | Already fast; marginal CWV gains. |
| 16 | Dark/light theme toggle + reduced-motion polish | L | L | Nice-to-have. |

---

## 3. Technical debt & hardening (carry into v2)

- **Secrets management:** SFTP password (and any keys) out of source; consider a `.env`-only + secret-scanning pre-commit hook.
- **Migration discipline:** prod `migrations` log was out of sync (reconciled). Standardize on `deploy_backend.py` → `migrate` now that it works; stop hand-creating tables.
- **Accessibility carry-over:** apply the mobile-menu `inert` pattern to **collapsed FAQ panels** (they're CSS-hidden but technically focusable) for full a11y on FAQ-heavy pages.
- **Worktree/main hygiene:** development happened on `main` directly this cycle; v2 should use feature branches + the existing CI.
- **Test coverage:** backend has PHPUnit wired in CI; add a few payment-webhook + lead-flow tests before the portal work.
- **Title template guard:** a lint/test to catch page titles that re-include the brand (the duplicate-brand bug) before it recurs.

---

## 4. Suggested sequencing (milestones)

- **M1 — "Turn it on" (1–2 wks):** P0 items 1–3. Activate tracking/payments, rotate secret, GBP. *Outcome: traffic measured, conversions tracked, nothing dormant.*
- **M2 — "Scale the surface" (3–5 wks):** P1 items 4–5. Programmatic pages + content hub. *Outcome: 10×+ ranking surface.*
- **M3 — "Convert" (3–4 wks):** P2 items 8, 11, 12. A/B testing + AI audit tool + booking. *Outcome: measurably higher lead rate.*
- **M4 — "Productize" (4–6 wks):** P2 items 9–10. Client portal + onboarding. *Outcome: retained-client platform.*

---

## 5. Open questions (need a decision before building)

1. **Payments use case** — deposit, first-month, or invoice-pay? (Pricing is monthly retainer; checkout is one-time. Pricing CTAs intentionally still go to `/contact`.)
2. **Programmatic pages** — go broad (all service×city combos) or curated (top 50 by search volume)? Broad risks thin content; curated is safer.
3. **Client portal scope** — read-only reports first, or full project/task visibility?
4. **Mailchimp vs native** — the agent-based email automation already covers nurture; is an external ESP (Mailchimp) still wanted, or double-down on native?
5. **AI audit tool** — gate the full report behind a lead form, or fully free for link-bait?

---

*Next step: review priorities + answer the open questions, then I can spin the agreed P0/P1 items into scoped tickets and start building.*
