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
| Outreach/email | outbox, approval controls, mail listeners | Draft/approval path exists | Human approval and compliant provider |
