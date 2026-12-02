# TechGeekStudio marketing-agent integration pilot

This is a manually run review sandbox. It reuses the existing Social Autopilot brand, curated service campaigns and proof checks. LangGraph executes the preparation and review stages locally; Repomix packs only the checked-in editorial policy; the two skills projects inform our own editorial checklist. Nothing calls an AI provider, crawls websites, contacts a social account, changes a schedule, sends analytics or deploys production code.

## Run the pilot

From the repository root, with Node 22+ and Python 3.11+:

```sh
python3 -m venv /tmp/tgs-marketing-preview
/tmp/tgs-marketing-preview/bin/python -m pip install -r integrations/marketing-preview/requirements.lock
npm ci --ignore-scripts --prefix integrations/marketing-preview
/tmp/tgs-marketing-preview/bin/python -B integrations/marketing-preview/preview.py --service seo --audience b2b
/tmp/tgs-marketing-preview/bin/python -B -m unittest discover -s integrations/marketing-preview -v
```

The result is an illustrative draft, not live research. It includes its buyer, practical teaching point, LinkedIn copy, review checklist and provenance. A valid run always ends as `needs_editor_review`; quality issues produce `draft_rejected`. Neither state is publishable. No external file or URL can be supplied to the command. Use only the checkout's reviewed code and lockfiles.

## All 12 recommendations

[Original Instagram carousel](https://www.instagram.com/p/DgNDAAWkZKl/). Existing agent names below refer to TechGeekStudio's registry or code; a proposed service is not a registered or healthy provider.

| Repository | Where it fits | Pilot result or deployment gate |
|---|---|---|
| [LangGraph](https://github.com/langchain-ai/langgraph) | SMM/Content managers | Runs the local prepare-and-review graph. Keep Laravel job scheduling authoritative for any future production workflow. |
| [n8n](https://github.com/n8n-io/n8n) | Operations/SMM approval reminders | Pending; private internal workflow only to start. Verify the [license for the exact agency use](https://support.n8n.io/article/can-i-use-your-license-for-my-use-case) and test signed, idempotent events before adding any production triggers. |
| [Crawl4AI](https://github.com/unclecode/crawl4ai) | Competitor Intelligence/SEO Manager | Pending; run in a separate read-only worker with allowed public destinations, rate limits and crawl policy, no private networks, and no client credentials. Compare coverage against the current Jina-based fetcher before adding fallback. |
| [Marketing Skills](https://github.com/coreyhaines31/marketingskills) | Content Manager/SEO | Adapted buyer, distribution and information-gain practices in the pilot. No remote skill installation or wholesale imports. |
| [Social Media Skills](https://github.com/pavelhov/social-media-skills) | SMM editorial review | Adapted source verification, clear evidence labels and pre-scheduling review. No third-party publisher from the skill is enabled. |
| [Repomix](https://github.com/yamadashy/repomix) | Local context preparation | Runs on a temporary directory containing one explicitly selected static policy. Keep the default secret scan; do not run against the full site or client folders or upload the output. |
| [ComfyUI](https://github.com/Comfy-Org/ComfyUI) | Creative Studio image generation | Pending GPU worker and model/asset license checks; validate curated workflow and bounded jobs, no unreviewed custom nodes. Keep the existing image renderer as fallback. |
| [Remotion](https://github.com/remotion-dev/remotion) | Creative Studio video templates | Pending validation of [commercial and automation terms](https://www.remotion.dev/docs/license/pricing) and a sample on the target renderer. Keep current FFmpeg rendering in control until measured. |
| [Postiz](https://github.com/gitroomhq/postiz-app) | Social Scheduler publishing adapter | Pending AGPL review and staging sandbox. Candidate primary adapter for an agreed missing channel. One provider owns each scheduled item; no upload or token in this pilot. |
| [TryPost](https://github.com/trypostit/trypost) | Social Scheduler alternative adapter | Pending AGPL review and sandbox parity tests. Evaluate behind the same contract; never send to both providers. Unknown publish outcomes must be reconciled rather than retried through another service. |
| [Metabase](https://github.com/metabase/metabase) | Analytics Manager/client reporting | Pending [license/embedding review](https://www.metabase.com/license), isolated read-only reporting data and a tenant isolation test. Start with aggregate internal metrics, not an embedded client dashboard. |
| [Langfuse](https://github.com/langfuse/langfuse) | Integration Health/agent QA | Pending confirmation of the chosen edition and hosting, storage and retention settings. Start with aggregate status, latency and error class. Do not export prompts, replies, tokens or client details. |

## Next promotion gates

1. Compare existing local drafts against the preview with human review; measure accepted draft rate, time per draft and sourcing misses using the same rubric. Keep the existing path available.
2. Validate isolated research and creative prototypes on synthetic data. Record licenses, resource cost, timeouts, a rollback path and proof that the fallback stays healthy.
3. Choose one publishing adapter per missing channel only after preview, explicit approval binding, duplicate-event and unknown-outcome tests. No parallel queues or automatic cross-provider retries.
4. Add read-only aggregate dashboards and redacted tracing only after environment and access review. Connect no production accounts until their rollout is scoped and tested.
