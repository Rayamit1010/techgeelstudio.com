# CI resilience and low-cost recovery

Incident: CI runs 45952835796, 45954610616 (rerun), and 45955309565 returned failed jobs without recorded execution steps; log download returned 404 BlobNotFound. This is consistent with pre-execution dispatch failure, not proof of billing exhaustion or a source-code defect. Current GitHub quota, billing budget, account policy and runner allocation annotations must be checked by the account owner. Do not rerun in a loop.

## Primary recovery
1. Open the failed run's summary and record its exact annotation. Check https://github.com/settings/billing and https://github.com/settings/billing/budgets (owner only); examine included compute, payment method, Actions budget and policy. Do not change spending without authorization. Check https://www.githubstatus.com/ and submit a GitHub Support ticket with run/job IDs, times and missing steps/log evidence if quota and policy are healthy.
2. The isolated CI runner probe uses Ubuntu 24.04, no checkout, no secrets, no dependencies, no deploy. A failure before any step here isolates the runner path further. A pass proves only allocation. The main CI pins Ubuntu 24.04 to eliminate ubuntu-latest image drift, without assuming it caused the incident.
3. Existing full CI uses scripts/ci-portable.sh with the same install, tests, health checks, TypeScript, scoped lint, build, migration and baseline commands; backend failure stays fatal and JUnit preservation remains. Only run these scripts in disposable checkouts, never on a production directory. Environment creation refuses to overwrite .env. Preserve release gates.

## Independent backup
Azure DevOps private project: request free Microsoft-hosted parallel job if not already granted (1,800 minutes/month, one concurrent job, 60 minutes/job). Connect only this private GitHub repo with Azure Pipelines GitHub App, create pipeline from existing azure-pipelines.yml on the reviewed branch. Disable fork builds, restrict service connection and pipeline edits, leave production secrets out. First run manually on exact candidate SHA; verify three jobs, test logs, runtime health and baseline. PHP provisioning uses signed ondrej/php PPA; verify package availability and all extensions on first hosted run. Node majors intentionally match existing CI; schedule lifecycle upgrade separately. GitHub and Azure may share base VM image tooling, but account/runner control planes differ.

Fallback is manual to avoid duplicate compute. Azure results must attach to the exact reviewed commit and all required checks must pass; do not waive GitHub branch rules or call the backup authoritative until the repository owner approves equivalent required checks with evidence. No deploy automation is enabled in Azure. Do not transfer secrets or make the repository public.

## Cost and operating rules
GitHub Free currently includes $12 compute/month (roughly 2,000 standard Linux minutes at $0.006/min when fully available); shared metered products can consume it. GitHub self-hosted runner usage is free, but infrastructure/maintenance are not. GitLab free hosted allowance is 400 compute minutes/month; a private mirror is optional only after approval. Azure free allowance is independent but activation is not guaranteed. Start with $0 extra spend; enable included-usage alerts and review usage weekly. Budget alerts and spending caps are owner settings; no budget changes performed. Keep GitHub concurrency cancellation and do not automatically repeat failures without a diagnosis. For larger demand, use a dedicated isolated ephemeral runner or obtain a cost-approved VPS, not the production Hostinger account or the owner's everyday laptop; no PR code with access to production secrets.

## Acceptance
- Allocation probe reaches shell and logs; full GitHub CI passes OR a separately approved equivalent Azure validation status is configured and passes for the exact merge candidate.
- Verify provider readback, deployment release SHA, CRM test attribution and no duplicate publishing before release.
- This PR only prepares config. It does not fix an account-level billing or dispatch restriction, register a runner, connect Azure, or verify any live publish. 
