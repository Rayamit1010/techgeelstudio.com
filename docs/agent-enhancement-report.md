# TechGeekStudio agent and email automation enhancement report

Date: 2026-10-26  
Status: Review before production implementation

## Executive summary

The repository currently contains 42 implemented agents across 13 departments. The least-privilege registry, autonomy levels, event routing, execution lifecycle, and dashboard API are already present. The next improvement should be a controlled reliability and observability pass rather than granting broader permissions.

This report is the approval baseline. The current working-tree UI prototype is intentionally not deployed to production. Implementation should be delivered in reviewable phases, with the complete backend and frontend test suites passing after every phase.

## Cross-fleet enhancements

### P0 — safety and reliability foundation

1. Add a registry consistency test: every concrete agent class must appear in exactly one department and have an explicit permission entry.
2. Add an autonomy/permission safety test: outbound, publishing, money, and destructive operations must not be classified as autonomy `A`.
3. Add idempotency keys for outbound email, WhatsApp, and social publishing so retries cannot duplicate a message.
4. Add a standard timeout, retry, and circuit-breaker policy for external APIs.
5. Add structured run metrics for every agent: records scanned, records changed, messages drafted, messages sent, skipped reason, duration, and provider usage.
6. Make failures actionable in the dashboard: error category, last successful run, fail streak, next retry, and recommended operator action.

### P1 — effectiveness

1. Replace “nothing to do” polling with event-first wakeups wherever an agent is idempotent.
2. Add dry-run and preview modes for all agents that write content or contact people.
3. Add per-agent configuration validation and safe defaults before execution.
4. Add department-level KPIs and trend charts rather than only per-run counters.
5. Add a shared deduplication helper for leads, campaigns, content, and tasks.

### P2 — scale and learning

1. Add workload budgets per agent and department.
2. Add provider cost/token metrics and monthly budgets.
3. Add outcome feedback loops (qualified lead, booked call, conversion, unsubscribe, bounce, and complaint).
4. Add scheduled regression fixtures for representative data and external API failure modes.

## Agent-by-agent enhancement backlog

Capability names below are the current grants, not proposed new permissions. Enhancements should preserve least privilege.

### SEO

| Agent | Current capability boundary | Recommended enhancement | Priority |
|---|---|---|---|
| `seo_manager` | Read database, read HTTP, write alerts | Add department KPI rollups, issue deduplication, and escalation summaries | P1 |
| `technical_seo` | Read HTTP/database, write alerts | Add crawl budget, canonical/indexability diffing, and evidence URLs | P1 |
| `on_page_seo_fix` | Read/write content, AI generation | Add dry-run diff, approval preview, and rollback snapshot | P0 |
| `seo_content_gap` | Read/write content, AI generation, email admin | Add source-quality scoring, cannibalization checks, and editorial queue output | P1 |
| `image_seo` | Read/write content, AI generation | Add alt-text confidence, duplicate-image detection, and bulk-change preview | P1 |
| `search_console` | Read HTTP/database, write alerts | Add query/page anomaly baselines and stale-data detection | P1 |
| `backlink_prospector` | Read HTTP/database, write content, write alerts | Add domain-quality scoring, deduplication, and human-review outreach queue | P1 |

### Content

| Agent | Current capability boundary | Recommended enhancement | Priority |
|---|---|---|---|
| `content_manager` | Read database | Add editorial calendar health, stale-content queue, and manager-level summaries | P1 |
| `blog_quality` | Read database, AI generation | Add rubric scoring, factuality flags, internal-link checks, and regression snapshots | P1 |
| `content_scheduler` | Read/write content | Add timezone-aware scheduling, collision detection, and cancel/reschedule audit trail | P0 |
| `newsletter_composer` | Read database, AI generation, email admin | Add subject-line variants, unsubscribe/footer validation, and spam-risk checks | P0 |
| `knowledge_base` | Read/write content | Add source freshness, duplicate-answer detection, and approval workflow | P1 |
| `ad_copy_generator` | Read database, AI generation, email admin | Add claim/policy linting, variant testing, and approval-only export | P0 |

### Social Media

| Agent | Current capability boundary | Recommended enhancement | Priority |
|---|---|---|---|
| `smm_manager` | Read database | Add channel KPI rollups, queue health, and failed-publish triage | P1 |
| `social_scheduler` | Read/write content | Add channel-specific validation, timezone handling, and collision detection | P1 |
| `social_auto_publish` | Read database, social publishing; autonomy B | Add explicit approval token, idempotency key, content preview, and rollback/unpublish guidance | P0 |

### Sales

| Agent | Current capability boundary | Recommended enhancement | Priority |
|---|---|---|---|
| `lead_qualifier` | Read/write leads, AI generation | Add qualification evidence, confidence score, and human override reason | P1 |
| `lead_scoring_refresh` | Read/write leads | Add score-change explanation, decay rules, and score audit history | P1 |
| `proposal_generator` | Read/write leads, AI generation; autonomy B | Add pricing/policy validation, approval gate, version history, and duplicate-send protection | P0 |
| `lead_nurture` | Read database, AI generation, outbound email; autonomy B | Add consent checks, frequency caps, reply detection, and unsubscribe suppression | P0 |
| `follow_up_sequencer` | Read database, AI generation, outbound email; autonomy B | Add sequence pause on reply, business-hour windows, and bounce handling | P0 |
| `stale_lead_reactivation` | Read database, AI generation, outbound email; autonomy B | Add stale definition, contact-frequency cap, and campaign attribution | P0 |
| `whatsapp_ai` | Read database, AI generation, outbound WhatsApp; autonomy B | Add opt-in verification, template compliance, rate limits, and conversation handoff | P0 |

### Customer Success

| Agent | Current capability boundary | Recommended enhancement | Priority |
|---|---|---|---|
| `onboarding` | Read database, outbound email; autonomy B | Add onboarding checklist state, SLA timers, and stop-on-reply behavior | P1 |
| `client_health` | Read database, email admin; autonomy B | Add explainable health score, intervention queue, and approval-safe re-engagement | P0 |
| `client_report` | Read database, AI generation, outbound email; autonomy B | Add report data validation, period comparison, and client-specific approval | P1 |
| `renewal_intelligence` | Read database, email admin; autonomy B | Add renewal forecast, risk evidence, and approval-controlled reminders | P1 |
| `support_classifier` | Read/write leads, AI generation | Add confidence threshold, unknown queue, and escalation SLA | P0 |
| `subscriber_reengagement` | Read database, outbound email; autonomy B | Add consent/frequency checks, cohort testing, and unsubscribe suppression | P0 |

### Finance

| Agent | Current capability boundary | Recommended enhancement | Priority |
|---|---|---|---|
| `invoice_collection` | Read database, outbound email; autonomy B | Add payment-state verification, reminder schedule, escalation, and duplicate-send protection | P0 |
| `invoice_intel` | Read database, email admin | Add aging buckets, anomaly flags, and reconciliation evidence | P1 |

### Analytics

| Agent | Current capability boundary | Recommended enhancement | Priority |
|---|---|---|---|
| `analytics_manager` | Read database | Add cross-channel KPI health, data freshness, and executive summaries | P1 |
| `weekly_analytics` | Read database, email admin | Add period-over-period comparisons, source freshness, and report preview | P1 |
| `anomaly_detector` | Read database, email admin | Add baseline windows, false-positive suppression, severity, and alert deduplication | P0 |
| `competitor_intel` | Read HTTP/database, AI generation | Add source citations, freshness expiry, and change-only reporting | P1 |

### Operations, Development, QA, CRO, Security, and DevOps

| Agent | Current capability boundary | Recommended enhancement | Priority |
|---|---|---|---|
| `operations_manager` | Read database, write tasks, pause agents | Add bounded remediation playbooks, approvals, and fleet-wide incident timeline | P0 |
| `development_manager` | Read HTTP/database, write alerts | Add deployment/version drift checks and evidence-linked incident reports | P1 |
| `qa_manager` | Read HTTP/database, write alerts | Add critical-route regression suite, browser checks, and severity scoring | P0 |
| `conversion_funnel` | Read database | Add funnel cohort analysis, attribution quality, and experiment backlog | P1 |
| `security_audit` | Read HTTP/database, write alerts, tighten secret modes | Add authenticated control checks, evidence retention, and remediation ticket links | P0 |
| `devops_monitor` | Read HTTP/database, write alerts | Add latency/error budgets, uptime windows, and incident deduplication | P0 |
| `integration_health` | Read HTTP/database, write alerts | Add per-integration freshness, credential-presence status (never values), and recovery guidance | P0 |
| `email_accounts` | Read identities, write alerts, create/edit/send/discard reviewed drafts | Inventory sender/admin/report identities and manage admin-reviewed drafts without exposing credentials or reading inbox contents; IMAP connections remain a separate opt-in integration | P0 |

## Email dashboard enhancement plan

The existing email dashboard already supports campaign creation, HTML preview, segmentation, scheduling, dispatch queueing, open/click tracking, campaign reports, deletion, and basic statistics.

Recommended improvements:

1. Campaign search and status filters.
2. Clear queued/sending/sent state with recipient estimates and last-processed time.
3. Consent, unsubscribe, bounce, and suppression counts before dispatch.
4. Send preview to an approved internal address before queueing.
5. Duplicate-send protection and an explicit approval confirmation for campaigns above a configurable recipient threshold.
6. Campaign comparison: delivered, unique opens, unique clicks, click-to-open rate, unsubscribes, and failures.
7. Template library with reusable approved headers, footers, unsubscribe links, and tracking-safe components.
8. Audit history for create, edit, schedule, dispatch, cancel, and delete operations.
9. Accessible keyboard navigation, focus states, empty states, and responsive campaign detail views.
10. Operational alerts when the campaign processor is late, repeatedly failing, or sending zero recipients unexpectedly.

## Delivery phases

### Phase A — report and test foundation

- Add registry consistency and autonomy safety tests.
- Add fixtures for email consent, suppression, duplicate dispatch, and provider failure.
- Capture baseline metrics for all 42 agents.

### Phase B — safety controls

- Implement idempotency, consent/suppression checks, dry-run previews, and approval gates for outbound agents.
- Improve email dashboard dispatch safety and audit history.

### Phase C — observability and dashboard

- Add agent health trends, failure categorization, KPI cards, department views, and email campaign comparisons.

### Phase D — effectiveness and scale

- Add event-first wakeups, cost budgets, outcome feedback, and workload balancing.

## Production gate

No phase should be deployed until:

- frontend TypeScript, lint, build, and accessibility checks pass;
- backend Composer install, PHPUnit, PHP syntax, and migration checks pass;
- outbound agents pass consent, duplicate-send, approval, and retry tests;
- authenticated dashboard smoke tests pass for agents and email campaigns;
- the Hostinger deployment workflow completes and public smoke checks return HTTP 200.
