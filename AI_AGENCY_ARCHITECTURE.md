# TechGeekStudio — Autonomous AI Agency: Audit & Architecture

**Date:** 2026-08-22 · **Auditor:** acting AI CTO / Chief AI Architect
**Method:** production database, live site, Laravel + Node codebases, adjacent SEO projects on this machine. Every number below was measured this week. Anything I could not verify is marked as such.

> **Rule I applied throughout, from your own brief:** *"Optimize for business outcomes, not number of agents"* and *"Do not build an AI agent when a simple cron job, API integration, or normal backend service is sufficient."* This document takes those seriously, including where they contradict the rest of the brief.

---

## 1. Executive summary

1. **Your 29-agent fleet has been dead for 96 days.** All enabled, all pinned to `last_run_at = 2026-05-18`; newest `agent_logs` row `2026-06-22`. Root cause: `AgentRun::isDue()` used `now()->diffInSeconds($past) >= $cooldown`. Carbon 3 returns a **signed** diff where Carbon 2 returned absolute, and `composer.lock` permits either. Measured: **-8,269,121 >= 1800 = false**. Fixed in `2cd742c`; deliberately **not deployed**.
2. **Nothing alerted, because a skip is not an error.** This is the defining failure mode of the whole estate — four separate silent outages this quarter (agent fleet, two-month traffic collapse, 0-byte `cron.log`, SMTP 535).
3. **The brief's premise is off in three places.** "AI SEO Autopilot" is Laravel `SeoAutopilotService`, **not** the SEO Command Center. **No Ads Command Center code exists** on this machine. `B:\Whitehat AI Backlinks Agent` is an **empty folder**.
4. **This request asks for ~40 agents across 7 departments. You have 1 client and have never raised an invoice.** Building that is the single worst use of your time available. Section 12 says so in detail.
5. **What genuinely works is narrower and better than the brief assumes**: the blog pipeline, the social pipeline, and Alex are all real, running, and now reasonably hardened.
6. **The infrastructure for an "AI organization" does not exist and mostly should not be built yet**: no queue in use (0 job classes, 0 rows), no RAG/vector layer, **no AI cost tracking of any kind**, and effectively **no tenant isolation** — `blogs`, `leads`, `page_views`, `testimonials` have no client column at all.
7. **Answer to your ultimate question: ~35% today, ~70% achievable in 90 days** — and the missing 30% is sales, not engineering.

---

## 2. Current architecture (verified)

| Layer | Reality |
|---|---|
| Frontend | Next.js 16, static export, self-hosted fonts, hermetic build, CI green |
| Backend | Laravel 12 on Hostinger shared hosting, PHP 8.4 CLI, MySQL |
| Scheduler | hPanel cron only. No systemd, no supervisor |
| Queue | `QUEUE_CONNECTION=database`, tables exist, **0 job classes, 0 rows — decorative** |
| Cache/Redis | none |
| AI routing | Gemini primary -> OpenRouter fallback -> curated bank. Verified working |
| Memory / RAG | **none.** No embeddings, no vector store. `KnowledgeBaseAgent` is a table reader |
| Cost tracking | **none.** No token, call or spend accounting anywhere |
| Tenant isolation | **effectively absent** — only `social_posts` has `user_id` |
| Monitoring | none until this week (traffic page + collapse alerting) |

---

## 3-5. Agent inventory, capability, maturity

Maturity scored 0-100 on the brief's axes (autonomy, tools, reliability, memory, monitoring, KPIs, escalation).

| Agent / system | Level | Maturity | State |
|---|---|---|---|
| **29 Laravel agents** | L2 workflow automation | **10** | **DEAD 96 days.** Not autonomous — no memory, no KPIs, no escalation, no inter-agent comms |
| SEO Autopilot | L3 autonomous | **62** | **Live.** Researches, writes 3,800-word posts, internal-links, publishes, pings IndexNow. Real anti-fabrication rules. No rank tracking, no GSC feedback |
| Social Autopilot | L3 autonomous | **68** | **Live.** Daily FB+IG, carousels, Reels, gated learning loop, retry logic, dashboard mirror. Highest-maturity component you own |
| Alex (chatbot) | L1 tool-using | **45** | **Live.** Now detects buying intent server-side and captures in one form. No memory across sessions |
| SEO Command Center | L2 | **40** | Separate repo (`ai-seo-center`), Vercel, **still SQLite**, no billing, no rank tracking |
| Ads Command Center | — | **0** | **No code exists.** Planned only |
| LINK-FORGE | — | **0** | **Empty directory** |

**Nothing you own is above Level 3.** There are no manager agents, no agent-to-agent messages, no shared task queue. Calling the current estate an "AI organization" is not supportable.

---

## 6-9. Website, SEO, content and social audits

**Website / conversion.** Technically sound: all routes 200, correct LocalBusiness schema (Delhi), 193 pages indexed, hermetic build. Conversion was actively broken and is now fixed — the exit-intent popup silently discarded leads on any failure, and Alex captured **1 of 17** conversations that contained explicit buying intent ("I want to get a quote for SEO", "Get a Quote").

**SEO.** Content production is strong; measurement is absent. 135 posts, internal linking 0 -> 398, cannibalisation consolidated onto 21 pillars, IndexNow live. But **GSC has been disconnected since the refresh token died**, there is **no rank tracking**, and **6 backlinks with 0 earned** is the actual reason nothing ranks commercially. More content does not fix a link problem.

**Content.** Templating concern is **half right, and worth correcting precisely**: 76 of 135 titles (**56%**) contain "Complete Guide". But **opening sentences are not duplicated** — zero identical 60-character openers across 200 sampled posts. Fix title/angle diversity; the bodies are fine.

**Social.** Already does most of what the brief asks a "Social Media Manager Agent" to do: per-platform captions (FB and IG differ), tiered hashtags, carousels, Reels, engagement collection, and a performance loop that is **deliberately gated** until the data can support a conclusion. It is **not multi-client** — that is the real gap, not intelligence.

---

## 10. SEO Pilot / SEO Command Center

It is a **separate product** (`github.com/Rayamit1010/ai-seo-center`), not infrastructure for this agency. On SQLite, no billing, no rank tracking.

**Recommendation: park it.** Turning it into "an AI SEO department" (option D) while the agency has one client is building a SaaS you have no customers for. Either commit to it as a product with its own GTM, or freeze it. Do not half-fund it from agency time.

---

## 11-12. Missing capabilities, and the agents I refuse to recommend

**Genuinely missing and worth building (P0/P1 only):**

| Gap | Priority | Why |
|---|---|---|
| **Agent liveness monitoring** | **P0** | A 96-day outage went unseen. Every other agent investment is worthless without this |
| **AI cost tracking** | **P1** | You have zero visibility into spend. Cannot manage what is unmeasured |
| Rank tracking + GSC reconnect | P1 | SEO agent is flying blind; no feedback loop exists |
| Tenant isolation (`client_id`) | P1 — **blocked until client #2** | Prerequisite for any client-facing agent work |
| Ads delivery | P1 | Sold on the site, backed by a dead stub. **Blocked on API credentials** |

**Agents from your brief I am recommending against, for now:** CEO/Orchestrator, COO, seven Department Managers, Frontend/Backend/Database/QA/Security/DevOps agents, Meeting Preparation Agent, Feedback Agent, Business Intelligence Agent.

**Why:** a manager agent's job is routing work between subordinates. With one client and a handful of daily jobs there is nothing to route. You would be adding ~40 new failure modes to a system that just proved it cannot notice 29 agents dying. Your own brief, section 25: *"Do not create agents simply because an AI can technically be given a job."*

---

## 13-15. Hierarchy, manager relationships, agent communication

The right hierarchy **today** is two layers, not five:

```
Amit (final authority)
  └── Health Monitor  ← P0, the only new agent that matters now
        ├── SEO Autopilot      (live)
        ├── Social Autopilot   (live)
        ├── Alex               (live)
        └── 29 revived agents  (staged)
```

**On agent-to-agent communication:** you do not need a message bus, an event bus or a workflow engine yet. You need agents that reliably run at all. The standard message envelope in your brief (sender/receiver/task_id/confidence/escalation) is well designed — build it when two agents actually need to hand work to each other. Today none do.

**Do not build:** message queues, event bus, agent memory service, workflow engine. **Do build:** one `agent_health` check reading the `agent_runs` table you already have.

---

## 16-17. 24/7 operation and event-driven workflows

Your brief asks for 30 event-driven workflows. Here are the **five** that pay for themselves; the other 25 are premature.

| Trigger | Chain | Status |
|---|---|---|
| Agent overdue > 3x schedule | Health Monitor -> email Amit | **P0, build now** |
| Zero visits in 7 days | Traffic page banner -> alert | **shipped this week** |
| Publish fails | retry -> log -> alert | shipped (Gemini/Graph/SFTP) |
| New lead arrives | capture -> notify both mailboxes | shipped and verified |
| Ranking drop | GSC -> SEO agent -> brief | **blocked on GSC reconnect** |

**Schedule.** Keep hPanel cron. Do **not** introduce BullMQ/Redis: there is no Redis on this host, the queue you already have has zero jobs in it, and adding a broker adds a failure mode without removing one. Your brief's rule 30 agrees.

---

## 18-20. Memory, human-in-the-loop, security

**Memory.** No RAG. Do not add a vector database. At 135 documents, Postgres/MySQL full-text or a plain keyword match beats an embedding pipeline on cost, latency and debuggability. Revisit past ~10k documents or when semantic recall demonstrably fails.

**Authority matrix — what I would enforce today:**

| Action | Authority |
|---|---|
| Draft content, analyse, report, detect issues | **AUTO** |
| Publish to own blog / own social | **AUTO** (earned — running clean for weeks) |
| Any client-facing email or message | **APPROVAL** |
| Any ad spend | **ESCALATE** — zero autonomous spend, indefinitely |
| Production code or schema change | **ESCALATE** |

**Security — the real risks, ranked:**
1. **One password protects SSH, SFTP and email**, hardcoded at `deploy_backend.py:10`, and it has appeared in chat transcripts. **This is your top security issue and it is not an agent problem.**
2. No per-agent credential scoping — every agent runs with full app privileges.
3. Prompt injection: low exposure today (no agent ingests untrusted third-party text into a tool-calling loop), but the moment a "Competitor Monitoring" or "Comment Reply" agent exists, it becomes real.

---

## 21-25. Technology, database, queue, monitoring, cost

**Keep:** Laravel + MySQL + hPanel cron + the existing multi-provider AI router. It works and it is understood.
**Build:** `agent_health` monitoring; an `ai_usage` table (agent, model, tokens, estimated cost, timestamp).
**Do not build yet:** Redis, BullMQ, vector DB, staging environment, dead-letter queues, Kubernetes-anything.

**Cost control.** You currently track **nothing**. Before any budget policy, add measurement: one table, one insert per AI call. Routing policy (Haiku for classification, Sonnet for drafting) is worth defining *after* you can see where money goes. Today the estate runs largely on Gemini free tier, so real spend is probably near zero — but nobody can prove that, which is the point.

---

## 26-30. KPIs, evaluation, tenancy, dashboard, exec report

**The only KPI that matters this quarter:** *time-to-detect an agent stall.* Currently **96 days**. Target: **under 2 hours**. Every other KPI is downstream.

**Tenancy.** `blogs`, `leads`, `page_views`, `testimonials` have **no client column**. Multi-tenancy is a schema migration plus a global scope, and it is **correctly blocked until you have a second client**. Building it now is speculative work.

**Dashboard.** You already have `/dashboard/*` including new Traffic and Testimonials pages. Add one **Agent Health** panel. Do not build a 7-department AI Operations Centre for 29 cron-triggered PHP classes.

**Daily executive report.** Worth building — but as *one email from the Health Monitor*, not an "AI COO". Content: what ran, what failed, what is overdue, what needs a decision.

---

## 31. KEEP / IMPROVE / BUILD / REMOVE

| Component | Verdict | Why |
|---|---|---|
| SEO Autopilot | **KEEP + IMPROVE** | Works; add title diversity + GSC feedback |
| Social Autopilot | **KEEP** | Highest-maturity thing you own. Do not touch except multi-tenancy |
| Alex | **KEEP + IMPROVE** | Capture fixed; add cross-session memory later |
| 29 Laravel agents | **REPAIR, then triage** | Fix shipped. Several are speculative — audit value before reviving all |
| `AdCopyGeneratorAgent` | **REMOVE or BUILD properly** | A dead stub backing a sold service is worse than nothing |
| LINK-FORGE | **REMOVE the reference** | Empty directory presented as a system |
| Ads Command Center | **DO NOT BUILD YET** | Blocked on credentials; no client demand |
| SEO Command Center | **PARK** | Separate product, no GTM, competing for the same hours |
| Queue / Redis / BullMQ | **DO NOT BUILD** | 0 jobs today; adds failure modes |
| Vector DB / RAG | **DO NOT BUILD** | 135 docs does not justify it |
| 7 department manager agents | **DO NOT BUILD** | Nothing to manage at 1 client |

---

## 32-34. Priorities and 30/60/90

**P0 — this week**
1. Build the **Health Monitor** (separate cron; a monitor sharing `agents:run` dies with it). Alert on **overdue and skip-streaks**, not just errors. **S**
2. Deploy `2cd742c` **in stages** — disable outbound-messaging agents first (`lead_nurture`, `follow_up_sequencer`, `stale_lead_reactivation`, `subscriber_reengagement`, `invoice_collection`, `whatsapp_ai`, `newsletter_composer`). After 96 days dormant their first run could fire a backlog at real people. **S**
3. **Rotate the shared password.** **S**

**P1 — 30-60 days**
4. `ai_usage` cost table. **S**
5. Blog title/angle diversification. **S**
6. Reconnect GSC; revive `WeeklyAnalyticsAgent` against the new `page_views` data. **M**
7. Triage the 29 agents — decide which deserve to live. **M**

**P2 — 60-90 days**
8. Ads Agent, once credentials exist. Recommend-only, zero spend authority. **L**
9. Tenant isolation, **when client #2 signs**. **M**

**Not scheduled:** orchestrator, department managers, RAG, event bus, SEO Pilot productisation.

---

## 35. The ultimate question

> *"If I disappeared for 30 days, how much could continue safely?"*

| Stage | Estimate | What actually carries on |
|---|---|---|
| **Today** | **~35%** | Blog publishes daily; social posts daily; site serves; leads captured and emailed. **But: 29 agents dead, no monitoring, nobody would notice a failure** |
| **After P0** | **~55%** | Same, plus you find out within 2 hours when something dies |
| **After P1** | **~70%** | Measured SEO feedback, cost visibility, a triaged live fleet |
| **Mature** | **~75-80%** | Realistic ceiling for a services business |

**The last 20-25% is not automatable and you should stop trying:** signing clients, scoping work, pricing, judgement calls on client relationships, and anything with legal or financial consequence.

**The honest sting:** the 65% that would fail today is *not* mostly technical. With **1 client and 0 invoices ever raised**, most of what "stops" when you disappear is **sales** — and no agent fixes that. You have built an impressive factory with no order book. The highest-return 30 days available to you is a Google Business Profile, reviews from your real portfolio clients, and outbound — not a seventh AI department.
