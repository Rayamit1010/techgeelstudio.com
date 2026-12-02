# SEO Operations Architecture

## Current verified shape

```text
Next.js dashboard + public site
        │ HTTP/Sanctum APIs
Laravel 12 backend
  ├─ Agent registry (29 seeded agents)
  ├─ Task/event/memory/outbox records
  ├─ SEO services (audit, autopilot, telemetry, GSC, keywords, links)
  ├─ AI provider router + usage accounting
  └─ Artisan scheduler / hPanel cron
MySQL production / SQLite test database
```

## Target incremental shape

1. Keep deterministic SEO extraction and validation in PHP services.
2. Use AI only for research, synthesis, classification, and drafts.
3. Route all writes through task records, approval policy, audit logs, and verification.
4. Keep health monitoring on an independent cron from the agent runner.
5. Add Chief SEO Manager coordination only after task state, evidence, and retry behavior are proven.
6. Add multi-client isolation at every query/job/storage boundary before onboarding client data.

Do not introduce Redis, a vector database, or dozens of manager agents until workload and evidence justify them.
