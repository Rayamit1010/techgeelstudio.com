# Phase 5 operations runbook

## Current baseline (26 October 2026)

- Primary site: HTTP 200, Hostinger CDN enabled, HTTPS redirect enabled.
- API health: `https://techgeekstudio.com/api/health` returns `status=ok` and `db=connected`.
- Production smoke monitor: `.github/workflows/production-smoke.yml`, every 15 minutes.
- Dependency audit: `npm audit --omit=dev --audit-level=high` reports zero vulnerabilities.
- Deployment: GitHub Actions builds and verifies the static export before SFTP upload.

## Release gate

1. Open a pull request and wait for CI, content regression tests, TypeScript, lint, and build checks.
2. Confirm the production smoke workflow is green after merge.
3. Confirm the deployment workflow's homepage, sitemap, and newest-blog checks pass.
4. If a deploy is unhealthy, stop publishing, keep the previous Hostinger build intact, and use the last successful commit for rollback.

## Incident response

- A failed scheduled smoke run is an alert, not proof of an outage. Re-run it once and compare `/`, `/sitemap.xml`, `/api/health`, and the service page.
- If the API health check reports a database failure, inspect the backend/runtime before changing the static frontend.
- If SFTP deployment fails, do not repeat destructive uploads manually; re-run the same GitHub Actions workflow after confirming Hostinger connectivity.
- Keep credentials in GitHub/Hostinger secret stores only. Never copy masked values into repository files.

## Capacity note

The 10-million-visits-per-month target requires measuring real traffic, cache-hit rate, origin response time, and database load before committing to a capacity number. The monitor provides an early warning signal; it is not a substitute for a controlled load test or Hostinger plan limits review.
