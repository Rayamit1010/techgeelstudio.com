# Lead Generation Event Taxonomy

Canonical contract for visibility, conversion, automation, and revenue reporting.

## 1. Event names

**Discovery:** page_view, content_view, search_impression, social_impression, social_profile_visit, local_profile_action

**Intent and capture:** form_started, form_submitted, audit_requested, chat_started, chat_qualified, whatsapp_clicked, call_clicked, email_clicked, meeting_requested

**Sales progression:** lead_created, lead_contacted, lead_qualified, meeting_booked, proposal_sent, deal_won, deal_lost

**Lifecycle:** nurture_started, nurture_replied, review_requested, review_received, unsubscribe, consent_revoked

## 2. Required envelope

Event name, event version, occurred-at timestamp, tenant ID, anonymous ID, session ID, lead ID when known, source, medium, campaign, content, term, landing page, service interest, agent, consent state, value when observed, and extensible properties.

## 3. Rules

1. Emit once at the source and deduplicate downstream with event ID or a deterministic idempotency key.
2. Preserve first-touch and last-touch attribution separately.
3. Never put passwords, access tokens, message bodies, or unnecessary PII in analytics events.
4. Hash/tokenize identifiers where a provider requires it; retain originals only in the protected lead record.
5. A lead can have many events, but one canonical lead ID and current lifecycle stage.
6. Revenue is observed only from the CRM/commercial record; never infer won value from a click.
7. Automated outbound actions reference consent, template/version, agent, and stop-condition state.

## 4. Minimum dashboard views

- Visibility by source, campaign, landing page, and service.
- Funnel: view → lead → qualified → booked → won.
- Speed-to-lead and SLA breaches.
- Attribution completeness and unknown-source rate.
- Agent actions, failures, duplicates, and cost by business outcome.



