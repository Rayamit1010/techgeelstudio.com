# TechGeekStudio vNext — Prioritization and Approval Gates

## Scoring model

Score impact, confidence, and urgency from 1–5. Score effort and risk from 1–5, where higher is harder/riskier.

Priority score = (impact × confidence × urgency) / (effort × risk).

## Ranked backlog

| Rank | Work item | Impact | Effort | Risk | Gate |
|---:|---|---:|---:|---:|---|
| 1 | Independent Agent Health Monitor | 5 | 1 | 1 | alert test + overdue simulation |
| 2 | Canonical lead/event/attribution contract | 5 | 2 | 2 | duplicate and PII tests |
| 3 | Revive and triage existing agents safely | 5 | 2 | 4 | staged dry-run; messaging disabled first |
| 4 | Social/creative variant and client-isolation foundations | 4 | 3 | 3 | tenant and publish-fixture tests |
| 5 | Local Visibility + Content Editorial | 5 | 3 | 2 | evidence/source and indexation checks |
| 6 | Lead Response & Qualification | 5 | 3 | 4 | consent, handoff, SLA test |
| 7 | Nurture and CRO experiments | 4 | 3 | 4 | suppression and approval test |
| 8 | Attribution/Revenue Intelligence dashboard | 5 | 3 | 2 | source-to-revenue reconciliation |
| 9 | Ads recommendation agent | 4 | 4 | 5 | no-spend approval gate |
| 10 | Partnerships/referrals | 3 | 3 | 4 | outbound approval gate |

## Non-negotiable phase gate

Before moving to the next phase, provide automated tests and a reproducible command; provider smoke evidence; failure/retry/duplicate tests; permission, consent, and tenant-isolation checks; a cost/usage report; production read-only verification; and explicit owner approval in the release record.

## Approval requested

Approve the vNext plan and ranked backlog as the working specification. After approval, implementation starts at Phase 0 only; Phase 1 begins only after Phase 0’s test and release report is approved.



