# TechGeekStudio — Full Stack / API / Security Audit

> ⚠️ **HISTORICAL SNAPSHOT — 2026-06-16. Do not read as current state.**
>
> Kept for the reasoning and the integration inventory, both of which are still
> useful. The counts and versions below were true in June and are not now: the
> fleet has grown from 30 agents to 45, and the backend is on Laravel 12. Several
> "not configured" rows have since been wired up. Verify anything load-bearing
> against the code before acting on it.
>
> Its central claim also needs a correction. "Clean git secret hygiene (no `.env`
> committed)" was true of `.env` and false overall: `CLAUDE.md` carried the live
> SSH and MySQL passwords in plaintext, in this repository, on the date of the
> audit. Removed in 6c6804c. An audit that checks the usual hiding places and
> concludes "clean" is how that survived three months of review.

**Date:** 2026-06-16 · **Scope:** codebase + config (read-only). No secrets exposed; nothing created or changed during the audit.
**Stack (as of the audit date):** Laravel 11 API (`/backend`) + Next.js 16 frontend (`/frontend`), 30-agent automation framework.

> Live credential *validity*, billing status, and hosting-panel/cron runtime require owner verification (marked 🔑). This audit does not log into accounts or enter credentials.

---

## 1. Executive Summary

The stack is mature: 6 AI providers with fallback, Google Search Console + GA4 (OAuth), WhatsApp service, SMTP email automation, Sanctum auth with 2FA, rate-limited public endpoints, and clean git secret hygiene (no `.env` committed; `APP_DEBUG=false` in production). The gaps are integrations that are **scaffolded but not configured**, plus a few security-hardening items — not architectural problems.

**Top risks:** (1) CAPTCHA disabled → form-spam exposure; (2) payments wired in the admin UI but not connected; (3) conversion-tracking pixels missing (Meta/Google Ads/LinkedIn); (4) WhatsApp credentials likely unset; (5) automation only runs if the production `schedule:run` cron is active (unverified).

---

## 2. API Inventory (configured = key present in `.env`; not a validity check)

| Integration | Purpose | Configured | Notes |
|---|---|---|---|
| OpenRouter/OpenAI/Claude/Gemini/Groq/Grok | AI content, chatbot, SEO | ✓ all | 6-provider fallback; active = `AI_PROVIDER` |
| Google Search Console | SEO data (OAuth) | ✓ | `/api/gsc/callback` |
| Google Analytics 4 | Traffic/conversions | ✓ | ID `G-2EWTKRB03K` hardcoded in `layout.tsx` + GA4 refresh token |
| PageSpeed / DataForSEO / SERP API | SEO telemetry, rank data | ✓ | ⚠ trailing-space key names |
| Unsplash / Pexels | Blog images | ✓ | |
| SMTP (mail) | Lead notify, nurture, welcome | ✓ | powers email-automation agents |
| WhatsApp Business API | Chatbot/follow-ups | ⚠ coded, no `WHATSAPP_*` in `.env` | likely not connected |
| Cloudflare Turnstile (CAPTCHA) | Bot protection | ✗ keys unset | **disabled → no form protection** |
| Slack | Alerts | ⚠ `.env` has webhook URL, config wants bot token | mismatch |
| Razorpay / Stripe | Payments | ✗ admin UI fields exist, env unset | scaffolded, not connected |
| Postmark/Resend/SES/S3 | Email/storage alternatives | ✗ referenced, unused | SMTP + local disk active |

**Webhooks:** WhatsApp (GET verify + POST), GSC OAuth callback, GA4 OAuth callback.
**Cron (server scheduler):** `email:process-campaigns` (1m), `agents:run` (5m), `seo:autopilot` (daily/weekly). 🔑 all require active production `schedule:run` cron.

---

## 3. Missing Integrations

- **SEO:** ✓ Search Console, GA4, PageSpeed. ✗ Google Tag Manager, Google Business Profile API, Bing Webmaster.
- **Marketing:** ✓ GA4 events. ✗ Meta Pixel, Meta Conversions API, Google Ads conversion tracking, LinkedIn Insight Tag.
- **CRM:** built-in leads + AI scoring ✓. External (HubSpot/Zoho/Salesforce) — only if desired.
- **Communication:** SMTP ✓, WhatsApp (needs credentials). ✗ Twilio, Telegram, Gmail API.
- **Payments:** Razorpay/Stripe **UI only**; PayPal absent.
- **AI:** OpenAI/Claude/Gemini (+3) ✓ — over-provisioned.
- **Storage:** local disk; ✗ S3/R2/GCS (only at scale).
- **Security:** Turnstile coded (keys unset), `.htaccess` headers + HSTS present; ✗ WAF/malware monitoring.

---

## 4. Security Review

**Strengths:** no secrets in git; `APP_DEBUG=false` prod; rate limits (login 5/min, forgot-pw 3/min, leads 10/min, chatbot 10/min); dashboard behind `auth:sanctum` + audit middleware + 2FA; XSS defense (tag-stripping + React escaping + DOMPurify); Eloquent (parameterized); admin env-writer uses an allowed-keys whitelist.

**Findings:**
| Sev | Finding | Fix |
|---|---|---|
| High | CAPTCHA disabled (Turnstile keys unset) | set `TURNSTILE_SECRET_KEY` + `NEXT_PUBLIC_TURNSTILE_SITE_KEY`; add widget to all forms |
| Med | WhatsApp likely unconnected (no `WHATSAPP_*`) | verify & set credentials |
| Med | free-audit & checklist forms have no CAPTCHA field | add Turnstile widget |
| Low | trailing-space env keys (`GEMINI_API_KEY `, `GROK_API_KEY `, `DATAFORSEO_*`, `SERP_API_KEY `, `SLACK_WEBHOOK_URL `) | trim; verify they resolve |
| Low | Slack config/key mismatch (bot token vs webhook URL) | align config + `.env` |
| Low | GA ID hardcoded | move to env for env separation |
| 🔑 | production `schedule:run` cron active? | verify in hPanel; run `php artisan mail:test` |

---

## 5. Account Checklist (create nothing until approved)

| Service | Why | Plan | Sign-up |
|---|---|---|---|
| Cloudflare Turnstile | free CAPTCHA — close spam hole | Free | dash.cloudflare.com → Turnstile |
| Meta Pixel + Conversions API | track FB/IG ad conversions | Free | business.facebook.com → Events Manager |
| Google Ads (conversion import) | feed conversions to ad bidding | Free (spend separate) | ads.google.com |
| Google Tag Manager | manage tags without deploys | Free | tagmanager.google.com |
| Bing Webmaster | free extra search traffic | Free | bing.com/webmasters |
| Google Business Profile API | local SEO / reviews | Free | business.google.com |
| Razorpay or Stripe | activate payments (UI built) | Free setup, % per txn | razorpay.com / stripe.com |
| LinkedIn Insight Tag | B2B retargeting | Free | linkedin.com/campaignmanager |

🔑 Owner must verify per service: account exists, API enabled, credentials valid, billing set.

---

## 6. Priority Fixes & Plan

**This week (free, high impact):** enable Turnstile on all forms; verify production cron + `mail:test`; verify WhatsApp credentials + fix Slack/trailing-space env keys.
**Next (growth):** Meta Pixel + Conversions API + Google Ads conversion tracking (ads currently run without conversion feedback); choose Razorpay or Stripe and finish the connection.

---

## 7. Implementation Status (this engagement)

- ✅ Audit report (this file).
- ⏳ Turnstile wiring (frontend forms) — env-gated, activates when keys set.
- ⏳ Marketing pixels (Meta / Google Ads / LinkedIn) — env-gated, wired to existing conversion events.
- ⛔ Payments (Razorpay/Stripe) — held pending provider choice + product/pricing decisions.
