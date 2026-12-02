# TechGeekStudio Agent Roadmap — Visibility and Leads

**Status:** Proposal for approval  
**Rule:** strengthen existing agents before adding new autonomous surfaces.

## 1. Existing agent portfolio

| Existing capability | Current role | vNext improvement | Priority |
|---|---|---|---|
| SEO Autopilot / SEO Manager | research, technical/content SEO | topic diversity, local intent, Search Console feedback | P0 |
| Social Autopilot / Social Scheduler | Facebook/Instagram publishing and learning loop | client isolation, variant registry, native Reels, lead attribution | P0 |
| Creative Studio 2.0 | deterministic creative production | brand memory, briefs, scene graph, approval, provenance | P1 |
| Alex Chatbot / Chatbot Inbox | conversation and lead capture | intent memory, routing, qualification, human handoff | P0 |
| Leads & CRM / qualifier / scoring | lead records and scoring | canonical lifecycle, source attribution, SLA timers | P0 |
| Email Campaigns / Email Accounts | sending and drafts | consent, sequences, suppression, delivery analytics | P1 |
| WhatsApp | lead and message surface | templates, webhook state, opt-in/out, SLA, escalation | P1 |
| Analytics / Weekly Analytics | reports and funnel views | event contract, revenue attribution, anomaly detection, health | P0 |
| Automation | scheduled workflows | idempotency, retries, run history, safe replay | P0 |
| Portal / proposals / invoices | delivery and commercial workflow | approval center, secure documents, renewal signals | P2 |

## 2. New agents worth building

### Agent Health Monitor — P0

Detect overdue runs, skip streaks, failed jobs, delivery failures, and missing heartbeats using an independent schedule. Alert; do not silently restart production jobs. KPI: detect a stalled agent in under two hours.

### Local Visibility Agent — P0

Coordinate Google Business Profile, local landing pages, NAP consistency, LocalBusiness/Service schema, review requests, and local query opportunities. KPI: qualified local actions and local leads. Draft replies and changes; never create deceptive reviews or unsupported claims.

### Content & Editorial Agent — P0

Turn search demand and sales questions into evidence-backed briefs, differentiated articles, refresh tasks, internal-link recommendations, and content decay alerts. KPI: non-branded clicks, assisted leads, and content-to-qualified-lead rate.

### Social Creative & Distribution Agent — P0

Create platform-native hooks, carousels, Reels, covers, captions, accessibility text, and controlled variants through the existing Social Autopilot. KPI: qualified profile/link actions and assisted leads per variant. No copied references or risky claims.

### Lead Response & Qualification Agent — P0

Respond to enquiries, classify service and urgency, collect missing details, score fit, and route to a human or nurture path. KPI: speed-to-lead, qualification completeness, booked-call rate. Consent-aware; never invent pricing or guarantees.

### Lead Nurture & Retention Agent — P1

Run opted-in email/WhatsApp sequences for leads, customers, reviews, and renewals with suppression and stop rules. KPI: reply, booking, reactivation, retention, and unsubscribe rates.

### CRO & Landing Page Agent — P1

Diagnose funnel leaks and propose service pages, proof blocks, forms, CTAs, and test variants. KPI: qualified conversion rate. Changes are drafted and tested before publish.

### Campaign & Ads Agent — P1, recommendation-only first

Plan Meta/Google campaign structures, audiences, creative briefs, tracking checks, and budgets. KPI: attributable qualified pipeline and cost per qualified lead. Zero autonomous spend until controls are verified.

### Attribution & Revenue Intelligence Agent — P1

Connect source → session → lead → qualification → booking → proposal → won revenue. KPI: attribution completeness and decision latency. Protect PII and distinguish observed from inferred data.

### Partnerships & Referral Agent — P2

Find partner/referral opportunities, prepare personalized drafts, and track responses. Research and drafting are automatic; sending requires approval.

## 3. Recommended build order

1. Health Monitor.
2. Canonical lead/event/attribution contract.
3. SEO, Social, Chatbot, CRM, Email, and WhatsApp hardening.
4. Local Visibility and Content & Editorial.
5. Lead Response & Qualification.
6. Nurture and CRO.
7. Attribution dashboard and experiments.
8. Ads recommendation workflow.
9. Partnerships/referrals and deeper client self-service.

## 4. Agent operating contract

Every agent declares purpose, trigger, inputs, outputs, integrations, state, permissions, approval boundary, idempotency key, retry policy, failure alert, PII handling, cost budget, KPI, and test fixtures. Use AGENT_CAPABILITY_SPEC_TEMPLATE.md.

## 5. Do not build yet

Do not add CEO/COO manager agents, a message bus, vector database, GPU infrastructure, or autonomous ad spending before the current fleet is observable, client-isolated, and producing measurable pipeline.



