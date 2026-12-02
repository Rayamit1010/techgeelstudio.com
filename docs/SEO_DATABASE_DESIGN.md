# SEO Data Design

Existing tables/models include blogs, keywords, keyword rankings, SEO alerts/fixes, website audit runs, agent runs/logs/tasks/events/memory/outbox, AI usage, clients, page views, leads, and link opportunities.

Phase 1 rules:

- Every new task has client/site scope, owner, risk, approval, evidence, retry, and rollback references.
- Every external credential is referenced by provider metadata, never copied into logs or prompts.
- Client-scoped queries must be enforced in middleware, services, jobs, and reports—not only in UI filters.
- Do not migrate existing production data or add speculative vector tables until a measured requirement exists.
