# SEO Capability Matrix (Phase 0 baseline)

Status meanings: **Verified** = code and local tests support the capability; **Partial** = meaningful implementation exists but coverage, credentials, or production evidence is incomplete; **Blocked** = external access or owner action is required; **Not implemented** = no credible implementation found.

| Department | Capability | Status | Evidence | Automation target | Blocker / next verification |
|---|---|---|---|---:|---|
| Technical | Crawl and website audit | Partial | `WebsiteAuditService`, `ResearchWebsiteAuditCommand`, `WebsiteAuditRunTest` | 90% | Run against approved sites; add crawl-depth/orphan fixtures |
| Technical | Robots and sitemap checks | Partial | `frontend/app/robots.ts`, sitemap route, static `robots.txt`/`sitemap.xml` | 90% | Production fetch and XML validation |
| Technical | Indexability/canonical/status checks | Partial | `TechnicalSeoAgent`, audit services and SEO tables | 80% | Verify representative URLs and Search Console data |
| Technical | Core Web Vitals/PageSpeed | Blocked/partial | dashboard/GSC surfaces; no verified PageSpeed credential/result in audit | 60% | Configure approved PageSpeed/GSC access |
| Technical | Structured data | Partial | Next.js page schemas and SEO helpers | 90% | Automated schema validation fixtures |
| Technical | Safe technical fixes | Partial | `OnPageSeoFixAgent`, `seo_fixes` migration, approval controls | 60% | Staging + rollback evidence |
| On-page | Metadata/title/description | Verified/partial | `SeoAutopilotService`, content libraries, SEO tests | 90% | Add broad page fixture coverage |
| On-page | Heading/content/readability | Partial | content helpers, BlogQualityAgent | 80% | Verify against rendered production pages |
| On-page | Internal linking | Verified locally | `InternalLinkService`, `BlogInternalLinksCommand` | 85% | Production diff and rollback evidence |
| On-page | Image SEO | Partial | `ImageSeoAgent`, `BlogSectionImageService` | 80% | Verify all media sources and alt-text writes |
| On-page | Cannibalization/content gap | Partial | `SeoContentGapAgent`, `KeywordPoolService`, similarity helpers | 70% | Connect verified ranking/query data |
| Content | Topic research and briefs | Partial | `TopicResearchService`, keyword expansion/pool services | 75% | Provider/rate-limit evidence |
| Content | Autonomous publishing | Partial | SEO Autopilot command/service and scheduler | 60% | Keep approval/quality gate and verify production run |
| Off-page | Backlink prospecting | Partial | `BacklinkProspectorAgent`, `link_opportunities` | 50% | Licensed data source and lawful crawl limits |
| Off-page | Outreach sending | Blocked by policy | approval/outbox controls; no autonomous sending allowed | 0% autonomous | Human approval and provider compliance |
| Off-page | Backlink verification | Partial | link opportunity models/services | 60% | External link monitoring source |
| Local | Local SEO audit | Partial | local audit pages and lead flows | 60% | Google Business/Profile API access |
| AEO/GEO | AI-search observation | Not verified | no authoritative production citation dataset found | 40% | Define data source and evidence model |
| Analytics | Search Console sync/rank telemetry | Partial | `SearchConsoleService`, `SeoTelemetryService`, `KeywordRanking` | 75% | Valid refresh token and scheduled production sync |
| Analytics | Lead/conversion attribution | Partial | lead attribution, page views, conversion tracking | 80% | Reconcile GA4/GSC/CRM IDs |
| Platform | Agent registry/permissions | Verified locally | `AgentRun`, `config/agents.php`, registry safety tests | 95% | Production authorization test |
| Platform | Task/event/memory orchestration | Partial | `AgentTask`, `AgentEvent`, `AgentMemory`, `TaskEngine` | 80% | Failure/restart/load tests |
| Platform | Liveness monitoring | Verified locally | `AgentHealthCommand`, hourly schedule, health tests | 95% | Independent production cron and alert delivery |
| Platform | AI usage/cost tracking | Partial | `AiUsage`, `AgentCostCommand`, provider router | 80% | Verify every provider call writes usage |
| Platform | Multi-tenant isolation | Partial | client/ownership migrations and middleware | 70% | Cross-tenant integration tests and client #2 |
| Platform | CI/CD failsafe | Partial | `.gitlab-ci.yml`, GitHub workflows | 80% | GitLab identity verification and pipeline run |

This matrix intentionally does not claim rankings, traffic, backlinks, citations, or revenue outcomes.
