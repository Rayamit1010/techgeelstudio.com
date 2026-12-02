# TechGeekStudio — 24/7 Agent Workforce: Audit & Design

**Date:** 2026-08-22 · **Method:** production database, live site, the Laravel codebase, and the adjacent SEO projects on this machine. Every claim below was measured. Where I could not verify something, it says so rather than guessing.

---

## Executive summary

- **The 29-agent fleet has been dead for 96 days and nobody knew.** All agents enabled, all pinned to `last_run_at = 2026-05-18`, newest `agent_logs` row `2026-06-22`. Root cause is one call in `AgentRun::isDue()` — Carbon 3 returns a *signed* diff where Carbon 2 returned absolute, so `now()->diffInSeconds($past) >= $cooldown` compared **-8,269,121 >= 1800** and was never true. Fixed in `2cd742c`, **deliberately not deployed** (see Phase 7).
- **A skip is not an error, which is why nothing alerted.** Same failure shape as the two-month traffic collapse and the 0-byte `cron.log`: the system was silent, not broken-looking.
- **"AI SEO Autopilot" on the site is NOT the SEO Command Center.** It is `backend/app/Services/SeoAutopilotService.php` in the Laravel app — a different system from `ai-seo-center`. The brief assumed otherwise.
- **No Ads Command Center codebase exists on this machine.** Nothing under `B:\` or `D:\` matches. **Designed, not deployed** — treat every claim about its 10 agents as unbuilt.
- **The blog template concern is half right.** 76 of 135 posts (**56%**) share the "Complete Guide" title pattern. But **opening sentences are not duplicated** — zero identical 60-character openers across 200 sampled posts. The boilerplate is in titles, not bodies.
- **Social is better covered than the brief assumes.** `social-autopilot/` publishes daily to FB+IG with carousels, Reels, a gated learning loop and retry logic. It needs client multi-tenancy, not a new SMM agent.
- **The binding constraint is not agents.** 1 client, 0 invoices ever raised, 0 real inbound leads. More automation aimed at an empty funnel changes nothing.

---

## PHASE 1 — Website and service-delivery audit

| Claimed capability | Reality |
|---|---|
| SEO | **Agent-delivered (partial)** — `SeoAutopilotService`, verified alive 2026-08-21, 5 posts in 7 days |
| Content Marketing | **Agent-delivered** — same pipeline, 135 posts |
| Social Media Marketing | **Agent-delivered (own channels only)** — `social-autopilot/`, daily 11:00 IST |
| PPC / Google and Meta Ads | **Not delivered** — `AdCopyGeneratorAgent` is a stub and dead; no Ads Command Center code |
| Graphic Design | **Partial** — `render.js` covers social creative only |
| Web / App / Shopify / CRM / CMS / UI-UX | **Human-delivered** — no agent coverage |
| Analytics and Reporting | **Newly agent-delivered** — first-party tracking + `/dashboard/traffic` shipped this week; `WeeklyAnalyticsAgent` exists but dead |
| "AI Agents" / "AI Automation" | **Marketed, currently non-functional** — the fleet backing this claim has been dead 96 days |
| "AI SEO Autopilot" (Scale tier) | **Real, but not what the brief assumed** |

**Blog templating (measured, 135 posts):** 76 titles contain "Complete Guide" (56%); 74 contain "Complete Guide 2026". **No duplicated opening sentences.** Risk is title-pattern self-competition, not copy-paste bodies.

**Portfolio depth:** 8 case studies, **all illustrative** — invented companies with fabricated revenue claims. Now flagged, labelled on-page, and the invented names stripped from every field. Genuine proof lives in `TrustedBySection` (~12 real, openable client sites).

**Conversion path:** contact form and CTA banner check `res.ok` correctly. Exit-intent popup was silently discarding leads (fixed). Chatbot captured **1 of 17** conversations containing explicit buying intent (fixed).

---

## PHASE 2 — Actual agent fleet

| Agent / system | Where | Trigger | Unattended today? | Output |
|---|---|---|---|---|
| **29 Laravel agents** | `backend/app/Agents/` | `agents:run` cron, 5-min | **NO — dead since 2026-05-18** | `agent_logs`, DB |
| SEO Autopilot | `SeoAutopilotService.php` | `seo:autopilot` daily 06:00 UTC | **YES** | `blogs` |
| Social Autopilot | `social-autopilot/` (Node) | hPanel cron 11:00 IST | **YES** | FB + IG, `social_posts` |
| Alex chatbot | `ChatbotService.php` | HTTP event | **YES** | `chatbot_conversations`, `leads` |
| Pageview beacon | `TrackController` | HTTP event | **YES** (new) | `page_views` |
| SEO Command Center | `B:\AI SEO Agent\seo-command-center` -> `github.com/Rayamit1010/ai-seo-center` | Vercel | Separate product, **still SQLite** | own DB |
| SEO-PRIME dashboard | `B:\AI FULLSTACK SEO MANAGER\seo-prime-dashboard` | — | Separate local project | — |
| LINK-FORGE / backlinks | `B:\Whitehat AI Backlinks Agent` | — | **Directory is EMPTY** | — |
| **Ads Command Center** | **not found anywhere** | — | **Designed, not deployed** | — |

---

## PHASE 3 — Gap analysis

| Service / function | Covered by | Priority | Why |
|---|---|---|---|
| **Revive the 29 agents** | fix committed, not deployed | **H** | Restores ~29 functions for one line; nothing else has this leverage |
| **Agent liveness alerting** | nothing | **H** | A 96-day outage went unseen; without this the revived fleet dies silently again |
| Ads / PPC delivery | nothing real | **H** | Sold on the site; agent is a dead stub |
| Blog title differentiation | SeoAutopilot | **M** | 56% share one template |
| SMM for clients | `social-autopilot` (own channels) | **M** | Engine exists; needs multi-tenancy |
| Graphic design for clients | `render.js` (social only) | **M** | Canva verified worse and uncallable from cron |
| Analytics and reporting | new traffic stack + dead agent | **M** | Half-built; finish by reviving the agent |
| Backlinks / LINK-FORGE | empty directory | **L** | Build-from-zero |

---

## PHASE 4 — Org chart, adjusted to reality

The Orchestrator is **not** first. Routing work between agents is worthless while agents can die unnoticed for three months — the Health Monitor comes first.

- Amit (final authority)
  - **Ops Orchestrator** (NEW, later)
    - **Agent Health Monitor** (NEW, **P0**)
    - Marketing Lead -> SEO Autopilot (LIVE) · Ads Agent (NOT BUILT) · Social Autopilot (LIVE, needs multi-tenancy) · Creative (`render.js`, social only)
    - Delivery Lead -> Web QA and Uptime (NEW) · Backlinks (EMPTY, build from zero)
    - Client Success -> Reporting (half-built) · Alex (LIVE, capture fixed)

---

## PHASE 5 — Charters that matter first

### Agent Health Monitor — P0, effort S
- **Mission:** guarantee no agent can fail silently.
- **Trigger:** hourly cron, **independent of `agents:run`** — a monitor sharing its runner dies with it.
- **Tasks:** compare each `agent_runs.last_run_at` against `schedule x 3`; alert on overdue, on `last_status = failed`, and on **skip streaks** — the 96-day outage was all skips and zero errors.
- **Tools:** existing `agent_runs` / `agent_logs`; email via the now-working SMTP.
- **KPI:** time-to-detect a stall. Target under 2 hours. Current: 96 days.
- **Autonomy:** read-only, alerts only, never restarts.
- **Escalation:** more than 3 agents overdue at once means infrastructure, page immediately.

### Ads Agent — P1, effort L
- **Mission:** deliver the PPC service the site already sells.
- **Blocked on:** Google Ads and Meta Marketing API credentials plus OAuth — **owner action**; nothing past a stub can be built without them.
- **Autonomy:** **zero spend authority in phase one.** Recommends; Amit applies. Revisit after 90 days of accurate recommendations.
- **Escalation:** any spend anomaly over 20% day-over-day.

---

## PHASE 6 — Runtime architecture

- **Scheduling:** keep hPanel cron. BullMQ/Redis is not justified — no Redis on this host, and the workload is a handful of daily jobs. A queue would add a failure mode without removing one.
- **Monitoring:** **alert on silence, not just on errors.** Every incident this quarter — agent fleet, traffic collapse, `cron.log`, SMTP — was silent rather than loud.
- **Retries:** already implemented where it matters (Gemini 3x backoff, Graph API throttle codes, SFTP 8-attempt window).
- **Cost guardrails:** Gemini free tier with OpenRouter fallback is live and verified. Per-agent token budgets are premature at this volume.
- **Audit logging:** `agent_logs` is adequate. The gap was reading it, not writing it.
- **Human-in-the-loop, phase one:** no ad spend, no client-facing email, no client comms without sign-off. Blog and own-channel social already publish unattended and have earned it.

---

## PHASE 7 — Roadmap

**Week 1 — highest leverage, no new build**
1. Deploy `2cd742c` **in stages.** First disable the outbound-messaging agents (`lead_nurture`, `follow_up_sequencer`, `stale_lead_reactivation`, `subscriber_reengagement`, `invoice_collection`, `whatsapp_ai`, `newsletter_composer`). After 96 days their first run could fire a backlog at real contacts. Bring read-only agents up, watch one cycle, then enable messaging agents one at a time. Effort S — but do not rush it.
2. Build the Health Monitor **before** re-enabling the rest. S

**Month 1**
3. Blog title/angle differentiation in `SeoAutopilotService`. S
4. Finish reporting by reviving `WeeklyAnalyticsAgent` against the new `page_views` data. M

**Month 2-3**
5. Ads Agent — blocked on API credentials. L
6. Social multi-tenancy for clients. M
7. Ops Orchestrator — only once 6+ agents are reliably alive.

**Explicitly deprioritised:** LINK-FORGE (empty), Ads Command Center (no code), SEO Command Center billing/Postgres — a separate product, not this business's constraint.

---

## Open questions for Amit

1. **Does the Ads Command Center exist anywhere I cannot see** — another machine or account? I found no code.
2. **Is `ai-seo-center` a product you intend to sell**, or infrastructure for TechGeekStudio? It is a separate repo on SQLite; the answer decides whether its billing/Postgres gaps matter at all.
3. **`B:\Whitehat AI Backlinks Agent` is empty** — was LINK-FORGE ever built?
4. **When the fleet is revived, which agents may contact real people unattended?** My default is none until each proves itself.
5. With 1 client and 0 invoices, **is agent expansion the right investment** versus demand generation? I would argue no.
