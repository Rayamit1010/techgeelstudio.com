# SEO Operations Runbook

## Daily

- Check `agents:health`, failed/overdue tasks, integration alerts, SEO telemetry, leads, and deployment status.

## When an agent is overdue

1. Confirm the independent health cron ran.
2. Inspect the agent run/log and last successful timestamp.
3. Check provider/cron/database availability.
4. Do not restart outbound agents blindly; review approval and backlog first.
5. Record the incident and recovery evidence.

## When Search Console is unavailable

Mark ranking/visibility claims as unverified, reconnect OAuth manually, and do not fabricate replacement metrics.
