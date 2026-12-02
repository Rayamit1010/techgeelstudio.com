# SEO Deployment Plan

1. Work on a feature branch.
2. Run backend tests, frontend tests/typecheck/build, YAML validation, and PHP syntax checks.
3. Review diff and security-sensitive changes.
4. Deploy backend/frontend through the existing approved Hostinger/Vercel paths.
5. Run migrations with backup and maintenance controls.
6. Verify scheduler entries, queues, health monitor, integrations, and public smoke URLs.
7. Observe logs and metrics before enabling any new outbound or production-changing workflow.

GitLab is an imported backup path; its shared-runner pipeline remains pending account verification.
