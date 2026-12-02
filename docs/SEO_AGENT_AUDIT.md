# SEO Agent Audit (Phase 0)

Date: 2026-10-30  
Scope: `backend/`, `frontend/`, `.github/workflows/`, database migrations, tests, and existing operations documentation.

## Evidence inventory

- 29 seeded runtime agents in `backend/database/seeders/AgentSeeder.php`.
- 45 agent classes in `backend/app/Agents/` (including base/result/manager classes).
- 24 Artisan commands in `backend/app/Console/Commands/`.
- 59 database migrations, including agent runs/logs/tasks/events/memory/outbox, AI usage, SEO telemetry, and audit tables.
- Schedules in `backend/routes/console.php` include `agents:run` every five minutes, independent hourly `agents:health`, SEO Autopilot, Meta account sync, queue draining, and log pruning.
- SEO services found: `SeoAutopilotService`, `SeoTelemetryService`, `SearchConsoleService`, `KeywordExpansionService`, `KeywordPoolService`, `InternalLinkService`, `WebsiteAuditService`, and `TopicResearchService`.
- Existing SEO/agent tests cover agent events, health, registry safety, security/SSRF, SEO Autopilot, SEO telemetry, website audits, and capability manifests.

## Verified runtime state

The repository contains a real Laravel + Next.js system, not a dashboard-only mock. It has persistent agent registry records, task/event/memory/outbox models, approval controls, provider routing, telemetry, and health monitoring. The current implementation is a single-tenant agency system with partial multi-client foundations; it is not yet a complete multi-client SEO SaaS.

## Test evidence

- Backend targeted suite: **43 tests, 159 assertions, 0 failures**; Laravel emitted deprecation/file-read warnings only.
- Frontend content tests: **4 passed, 0 failed**.
- TypeScript check: `npx tsc --noEmit` completed without reported errors.
- Focused ESLint invocation was not completed within the local execution window; treat lint as **not verified**, not passing.

## Findings

1. Technical, on-page, content-gap, Search Console, keyword, internal-link, telemetry, and audit primitives exist.
2. The 29-agent registry is broader than the verified SEO surface; many agents are general marketing/operations agents rather than complete SEO workers.
3. Search Console and external data providers are configuration-dependent. No evidence in this audit proves valid production OAuth/API credentials.
4. Backlink discovery is represented by `BacklinkProspectorAgent` and `link_opportunities`, but earned-link acquisition and publisher outcomes cannot be verified locally.
5. The dashboard exposes agent/SEO screens, but production data, permissions, and client isolation require runtime verification.
6. GitHub and GitLab CI configurations exist; the GitLab failsafe configuration is on `codex/failsafe-ci-backup` and still requires GitLab account verification to run hosted shared runners.
7. Production deployment, external outreach, ad spend, CMS writes, and credential rotation remain approval- or provider-dependent.

## Phase 0 conclusion

The existing system is a substantial, working foundation. It is **not evidence-based to mark the full master specification complete**. Phase 1 should harden the existing orchestration and verification surfaces before adding a large new department hierarchy.
