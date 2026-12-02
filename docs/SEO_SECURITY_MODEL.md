# SEO Security Model

- Use least-privilege permissions from `config/agents.php`.
- Keep outbound messages, ad spend, credential changes, production writes, and destructive changes approval-gated.
- Validate URLs and block SSRF/private-network targets before crawls.
- Treat crawled pages, competitor text, emails, and webhook payloads as untrusted content.
- Keep secrets in environment/provider stores; never commit or print values.
- Record audit logs for approvals, execution, verification, and rollback.
- Require tenant checks on every client-owned record and background job.
- Keep independent health monitoring and bounded retries to avoid silent or runaway failures.
