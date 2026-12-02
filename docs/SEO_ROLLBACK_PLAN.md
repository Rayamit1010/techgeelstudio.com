# SEO Rollback Plan

- Revert the feature branch/merge commit through Git, not an ad-hoc production edit.
- Restore database backups before destructive schema/data changes.
- Use `seo_fixes`, audit evidence, and deployment records to reverse content/metadata changes.
- Disable the affected schedule or integration before retrying a failing workflow.
- Preserve logs and task evidence; never delete incident evidence during rollback.
- Re-run smoke tests and health checks after recovery.
