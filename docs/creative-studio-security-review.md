# Creative Studio 2.0 security diff review

Reviewed range: `origin/main...feat/creative-studio-2`  
Reviewed: 2026-10-21

## Threat model

The protected admin dashboard, Laravel API, database, private local storage, queue, Node renderer, and future external AI/media providers are separate trust boundaries. Relevant attackers include unauthenticated internet users, compromised admin sessions, malicious or malformed uploaded media, untrusted creative text, and accidental cross-client data linkage. Primary risks are tenant-data disclosure, unsafe file handling, command injection, unlicensed asset use, spend abuse, stale approvals, and worker resource exhaustion.

Controls present in this change include Sanctum plus admin middleware, feature gating, validated and size-limited uploads to private storage, argument-array process execution, bounded timelines, optimistic locking, version-specific QA and approval, idempotent rendering, provider allowlisting, and client ownership checks.

## Findings resolved before merge

1. Campaign metrics accepted a campaign belonging to another client. The endpoint now enforces campaign and project ownership against `client_id`, with a regression test.
2. Mandatory QA checks could be replaced with arbitrary caller-selected keys. Dimensions, licensing, and branding checks are now explicit required gates.
3. Timeline assets were not independently verified at render time. Referenced assets must now be numeric asset IDs that are approved and belong to the project's client.
4. A very low configured timeout could produce an invalid worker process timeout. The queue timeout now has a safe minimum.
5. Cancellation could race with process completion and mark a cancelled render ready. The job now refreshes state before completion and discards a cancelled output.
6. Static AI client attribution could leak between long-running worker operations. Attribution now uses a scoped `try/finally` helper that restores prior context.

## Coverage and residual risk

All files changed in the branch were included in the diff review, with deeper tracing through authentication middleware, models, storage, rendering, and provider routing. No unresolved high- or critical-severity finding remains.

Residual operational risks require deployment controls: keep the feature flag disabled until queue workers and private storage are configured; isolate FFmpeg/Node workers with OS/container resource limits; scan uploads for malware in production; verify each enabled model and media license; set paid-provider budgets; and never expose the private render storage path directly.
