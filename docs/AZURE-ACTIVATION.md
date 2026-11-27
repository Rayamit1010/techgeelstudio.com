# Azure DevOps activation — TechGeekStudio

Status: configuration prepared; organization/subscription/runner activation and real builds remain unverified. Keep all projects private. No paid parallel jobs, VM, resource deployment, or secret migration is authorized by this configuration.

## Activate once in the owner account

1. Sign in at https://dev.azure.com/. Create or select a TechGeekStudio organization and create a private project named TechGeekStudio-CI (suggested names; existing organization may be reused).
2. Under Organization settings > Billing, link a valid Azure subscription. Review charges and terms before linking. Current Microsoft guidance (updated 2026-06-22) says the free hosted grant automatically applies after billing is configured for private projects: one parallel hosted job, 60 minutes/job, 1,800 minutes/month. Do not purchase additional capacity or Azure VMs. Check Organization settings > Pipelines > Parallel jobs and confirm the free hosted entitlement. Budget alerts are not a hard spending cap.
3. In Pipelines > New pipeline > GitHub, use the Azure Pipelines GitHub App, restricting its installation to Rayamit1010/techgeelstudio.com. Authorize only the required service connection and pipelines; disable fork builds and restrict pipeline editing and queue permissions to trusted maintainers. Do not add production secrets, SFTP credentials, Meta tokens, or deployment permissions.
4. Select Existing Azure Pipelines YAML file. On the reviewed branch containing this file, select /azure-runner-probe.yml. Save as TechGeekStudio-Azure-Probe. Run manually, recording the run link, result and allocation logs. This uses no checkout; it does not establish application correctness.
5. Create TechGeekStudio-Azure-CI with /azure-pipelines.yml. Save without running if the commit is not ready. Select the reviewed branch and supply its exact full lowercase Git SHA in expectedCommit. The checkout guard requires both Azure's source version and checked-out HEAD to match. This avoids accidentally validating a different revision. The guard does not replace trusted review of the YAML or scripts.
6. Confirm the three separate jobs (SocialAutopilot, Frontend, Backend) all succeed, including Laravel JUnit and failure baseline, Next.js type/lint/build, Social Autopilot tests and runtime health. Archive the exact SHA, run URL, test results and job logs. With the free single hosted slot, jobs queue serially; timeouts are 20/30/30 minutes, each below the 60-minute job limit. No actual usage estimate is claimed before the first run.
7. PR #53 and #54 predate the shared CI changes; integrate latest main into each candidate without discarding feature edits, review the resulting diff, and use each resulting exact SHA. Do not validate the original stale SHA against a different pipeline revision. Only consider a merge after required checks and review are satisfied. Azure evidence does not automatically override GitHub's required checks; configure an equivalent required check only after owner review and proof of correct integration.
8. For later projects, reuse reviewed scripts and a private project/service connection per repository; enable only after measuring capacity. Do not auto-trigger both CI providers on every push. Check hosted minutes under organization settings and keep deployment gates independent.

## Official setup references
- https://learn.microsoft.com/en-us/azure/devops/pipelines/licensing/concurrent-jobs?view=azure-devops
- https://learn.microsoft.com/en-us/azure/devops/pipelines/repos/github?view=azure-devops
- https://learn.microsoft.com/en-us/azure/devops/pipelines/security/secure-access-to-repos?view=azure-devops

No Azure authentication, organization creation, subscription linking, app installation, pipeline run, spending, merge, or deployment is performed by these files.
