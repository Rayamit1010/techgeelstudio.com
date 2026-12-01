# Independent CI failover controller

This optional external Linux controller uses GitHub's read-only Actions REST API and the Azure Pipelines run API. It never deploys, publishes, modifies GitHub check statuses, or retries a write after an ambiguous response.

## Safety boundaries

Run only from a trusted independent scheduler or disposable administrative runner, not the production website and not GitHub Actions. Explicitly approve the full current main SHA and store it in the external scheduler configuration. The tool checks the latest matching main CI run and only proposes a fallback if all three expected jobs completed with failure, runner_id=0 and no steps. Any application failure, cancellation, incomplete logs, GitHub API outage, moving main or pending run holds rather than triggering. An absent run is not proof of exhausted usage.

Dry run (no queue):
    python3 scripts/ci_failover.py --reviewed-sha FULL_REVIEWED_SHA

Before enabling apply, verify the Azure website validation definition uses azure-pipelines.yml from this repository, its credential scopes are restricted and it has no production service connections/variables, and that the account has sufficient remaining included minutes and no paid parallel capacity. The controller cannot read organization-wide billing. Verify the current merged YAML via an explicit manual Azure run first. Store AZURE_CI_PAT (build execute scope) and optional GITHUB_TOKEN securely on the external runner, not in the repository, arguments, or chat.

Apply from a single external Linux host with a persistent private state directory:
    python3 scripts/ci_failover.py --reviewed-sha FULL_REVIEWED_SHA --apply --pipeline-id VERIFIED_ID --state-dir /private/ci-state --monthly-cap 1 --included-capacity-confirmed

The cap is an explicit run reservation limit (1–10 monthly), not a provider billing limit. Each full Azure run has up to 80 job minutes; account capacity is shared. Choose the cap from measured available included capacity, start with one, and suspend the external scheduler if capacity is uncertain. Do not run multiple independent state directories. Keep the same state across restarts. The controller reserves before POST; timeout or unknown outcome stays reserved and blocks all new submissions until an operator reconciles Azure history. Never clear a reservation merely to retry. Completed runs are recorded but do not set a GitHub release status. A queued or held result exits nonzero so it cannot be mistaken for a passed check. To monitor a queued run, inspect its Azure receipt directly. Independent required-check integration and release authorization remain separate.

Tests: python3 -m unittest discover -s tests_deploy -p test_ci_failover.py -v. No live Azure queue or scheduler activation is performed by this change. Azure pipeline identity/response schema and organization quota must be validated in the actual account.
