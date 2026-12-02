# TechGeekStudio vNext — Growth Platform Plan

**Status:** Proposal for approval  
**Implementation:** Not started  
**Primary outcome:** increase qualified visibility, leads, booked calls, and attributable revenue without creating an unmonitored agent fleet.

## 1. Product direction

TechGeekStudio vNext is a measurable growth system for the agency and its future clients. It connects: Discover → Trust → Capture → Respond → Qualify → Book → Propose → Win → Retain.

Existing strengths (SEO publishing, Social Autopilot, Alex chatbot, analytics, email, and WhatsApp) become one coordinated funnel with clear ownership, observability, and human approval boundaries.

## 2. Current baseline and constraints

- Laravel + MySQL backend, Next.js frontend, Hostinger/hPanel scheduling, and a separate Node Social Autopilot.
- Existing agents are present, but prior audits found silent-run and monitoring gaps; health monitoring is a prerequisite for more automation.
- Social Autopilot is the most mature automation and should be extended, not replaced.
- Creative Studio is a deterministic single-brand social pipeline; client isolation and first-class creative records are prerequisites for selling it safely.
- Paid ads remain recommendation-only until provider credentials, conversion tracking, spend guardrails, and approval workflows are proven.
- Client-facing messages, ad spend, production schema changes, and destructive actions remain approval-gated until explicitly promoted.

## 3. Outcome scorecard

**North-star outcomes:** qualified leads/month; lead-to-booked-call rate; booked-call-to-proposal rate; proposal-to-won rate and attributable pipeline value; median speed-to-lead.

**Visibility indicators:** non-branded organic impressions/clicks; local calls, direction requests, website clicks, and reviews; social reach, retention, profile visits, link clicks, and assisted leads; indexation, ranking coverage, and pages producing assisted conversions.

**Reliability indicators:** agent success rate and overdue detection time; duplicate-post/send rate (target zero); event delivery and attribution completeness; AI calls with provider, model, usage, estimated cost, and outcome recorded.

## 4. Delivery phases and gates

Every phase ends with automated tests, integration smoke tests, a production read-only check, and a written go/no-go report. No next phase begins until the owner approves the gate.

### Phase 0 — Measurement and safety foundation

Adopt the event taxonomy in LEAD_GENERATION_EVENT_TAXONOMY.md; normalize UTM, landing-page, service-interest, agent, and consent fields; add idempotency for lead and publishing events; add independent agent-health checks and overdue/skip-streak alerts; record AI provider/model/usage/cost; define access scopes and approval boundaries.

**Exit evidence:** events visible in analytics, duplicate tests passing, health alert test received, and no secrets in source or logs.

### Phase 1 — Visibility engine

SEO Autopilot gains differentiated topic clusters, local intent, technical fixes, and Search Console feedback. Add local pages/schema/NAP checks, editorial briefs and refreshes, Social Autopilot variants and experiments, and review/reputation drafting.

**Exit evidence:** no duplicate publishing, every asset has source/approval metadata, and visibility metrics are attributed to a campaign or content object.

### Phase 2 — Capture and conversion

Build service-specific landing pages, short forms with progressive qualification, one lead record for WhatsApp/email/phone/chat/audit CTAs, consent and spam controls, and mobile/accessibility/speed checks.

**Exit evidence:** test leads arrive once, are attributed correctly, trigger the expected notification, and are recoverable from the dashboard.

### Phase 3 — Response, qualification, and nurture

Add lead response, qualification, consent-aware email/WhatsApp nurture, meeting booking, reminders, and CRM stages: new → contacted → qualified → booked → proposal → won/lost.

**Exit evidence:** sandbox and real test leads follow the correct path; no outbound message is sent without consent and a valid stop condition.

### Phase 4 — Experiments and paid growth

Add hook/offer/CTA/landing-page/nurture experiments; Meta/Google recommendations with Pixel/CAPI and GA4 validation; spend anomaly detection; retargeting only after consent review.

**Exit evidence:** experiment registry, control/variant data, conversion events, and human-approved budget changes.

### Phase 5 — Scale and client operations

Add tenant isolation, durable jobs, retries, idempotency, rate limits, dashboard read models, approval portals, audit logs, usage/cost controls, and capacity testing against the target of 10 million visits/month (not 10 million simultaneous users).

**Exit evidence:** load-test report, tenant-isolation tests, recovery drill, and operating runbook.

## 5. Architecture principles

1. Keep Laravel, Next.js, MySQL, Hostinger cron, and existing provider fallbacks until measured load requires change.
2. Prefer a normal service or scheduled job over a new agent when reasoning is not required.
3. Treat every agent action as a typed, logged job with owner, trigger, inputs, outputs, and failure policy.
4. Use deterministic rendering and structured data by default; use generative media selectively with budgets and provenance.
5. Alert on silence as well as explicit errors.
6. Separate draft, approve, publish, and measure states.

## 6. Approval decision

Approve the phase order and agent roadmap before implementation. Approval authorizes planning-to-build transition only; each phase still requires its own test report and production go/no-go confirmation.



