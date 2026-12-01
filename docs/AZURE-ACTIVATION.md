# Azure allocation and reviewed commit validation

Use the existing Rayamit1010 / TechGeekStudio project. This file is reconciled with the current CI failover controller, rather than restoring the old expectedCommit parameter or obsolete pipeline steps.

- Optional manual runner probe: select /azure-runner-probe.yml in the existing project. No checkout, secret variables, service credentials, or deployment. A passing probe only establishes allocation.
- Full CI: /azure-pipelines.yml requires the full reviewedCommit SHA and exact repository identity, Azure BUILD_SOURCEVERSION, clean checkout and HEAD. All three existing suites remain mandatory.
- Keep the existing manual pipeline and scheduler activation procedures in docs/CI-EXTERNAL-FAILOVER.md and docs/CI_FAILSAFE_BACKUP_PLAN.md. Do not create duplicate organizations or pipelines, purchase additional capacity or migrate production secrets.
- Run against an explicitly reviewed current commit and record exact SHA, job logs, and result. Confirm available included capacity in the owner account before queuing. This PR does not establish current entitlement, authenticate, activate a scheduler, or trigger Azure.

Older PR #56 proposed a separate weaker commit guard. The existing ci-verify-source.sh and its tests supersede it; the pipeline now also verifies Azure's reported source revision. No deployment capability is added.
