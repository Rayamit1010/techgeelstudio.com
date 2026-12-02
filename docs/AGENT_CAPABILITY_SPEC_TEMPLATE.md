# Agent Capability Specification Template

Copy this document for every new agent or major revision.

## Identity

- Name:
- Owner:
- Version:
- Status: draft / sandbox / approved / production / retired
- Business outcome:
- Related phase:

## Mission and boundaries

- Mission:
- In scope:
- Out of scope:
- Human approval required for:
- Never allowed to:

## Trigger and inputs

- Trigger: event / schedule / manual request
- Required inputs:
- Optional inputs:
- Data freshness requirement:
- PII or sensitive data:

## Actions and outputs

- Actions:
- Outputs:
- External side effects:
- Idempotency key:
- Audit record:

## Integrations and permissions

| Integration | Read | Write | Credential scope | Failure behavior |
|---|---:|---:|---|---|
| | | | | |

## Reliability

- Timeout:
- Retry policy:
- Rate limit:
- Fallback:
- Alert condition:
- Replay procedure:
- Rollback procedure:

## Quality and safety

- Success criteria:
- Evaluation fixtures:
- Factuality/originality checks:
- Consent/suppression checks:
- Untrusted-input handling:
- Human escalation path:

## Metrics and cost

- Primary KPI:
- Guardrail metrics:
- Business value event:
- Provider/model:
- Usage and cost budget:
- Dashboard location:

## Verification gate

- [ ] Unit tests
- [ ] Integration/provider test
- [ ] Duplicate/idempotency test
- [ ] Failure and retry test
- [ ] Permission/tenant-isolation test
- [ ] Production read-only smoke test
- [ ] Owner approval recorded



