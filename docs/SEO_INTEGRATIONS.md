# SEO Integrations and Blockers

| Integration | Code surface | Current evidence | Required owner action |
|---|---|---|---|
| Google Search Console | `SearchConsoleService`, `GscConnectCommand` | Implemented, credentials not verified in this audit | Reconnect/verify OAuth refresh token |
| GA4 | analytics/attribution helpers | Partial | Verify property and event reconciliation |
| PageSpeed | dashboard/audit surfaces | Not verified | Configure API and rate limits |
| Google Business Profile | local SEO surfaces | Not verified | Authorize GBP API if needed |
| Ahrefs/Semrush | no verified production adapter | Blocked | Licensed account/API and lawful usage |
| WordPress/Laravel CMS | backend APIs/deployment scripts | Partial | Test per client property |
| GitHub Actions | `.github/workflows/` | Existing, subject to account billing | Keep as primary when available |
| GitLab CI | `.gitlab-ci.yml` on failsafe branch | Imported, not pipeline-tested | Complete GitLab identity verification |
| Hostinger | deployment scripts and cron docs | Existing | Verify protected SFTP/cron variables |

## Blocker readiness checks

Run this on the backend host after changing any provider configuration:

```bash
php artisan integrations:health
php artisan integrations:health --probe --strict
```

The command never prints a secret. It distinguishes a healthy live provider,
credentials that are present but not yet probed, and a provider that still
requires an owner action.

| Blocker | What the code can verify | What still requires the account owner |
|---|---|---|
| Search Console | OAuth refresh and site access | Re-authorize if Google returns `invalid_grant` |
| GA4 | OAuth refresh and configured numeric property | Grant Analytics Data API scope and set `GA4_REFRESH_TOKEN`/property ID |
| PageSpeed | Key/quota probe | Create/restrict a Google Cloud key and enable PageSpeed Insights API |
| Backlinks | Bing own-link import and Serper discovery when keys exist | Bing verification and a licensed competitor backlink index |
| GitLab hosted CI | Pipeline file is present and safe | GitLab identity/billing verification before shared runners can execute |
| Production | `PRODUCTION_HEALTH_URL` HTTP probe | Hostinger SFTP/SSH secrets and an approved production deployment |

The command is intentionally strict about these external boundaries: a key
being present is not reported as a successful integration, and no fabricated
backlink or analytics data is allowed into the SEO agents.
| Outreach/email | outbox, approval controls, mail listeners | Draft/approval path exists | Human approval and compliant provider |
