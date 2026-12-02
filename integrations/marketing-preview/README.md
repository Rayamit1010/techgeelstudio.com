# Optional capabilities for TechGeekStudio agents

This companion adds tools to existing agent roles. The Laravel registry, schedules, outreach approvals, Social Autopilot publishing queue, and current providers are unchanged. No new agent is registered. The companion command is disabled by default and refuses production. The original `preview.py` entry point still works.

## Run the local preview

From the repository root, with Node 22+ and Python 3.12:

```sh
python3 -m venv /tmp/tgs-marketing-preview
/tmp/tgs-marketing-preview/bin/python -m pip install -r integrations/marketing-preview/requirements.lock
npm ci --ignore-scripts --prefix integrations/marketing-preview
PATH="/tmp/tgs-marketing-preview/bin:$PATH" npm --prefix social-autopilot run capabilities:preview -- --publisher postiz
/tmp/tgs-marketing-preview/bin/python -B integrations/marketing-preview/extension_preview.py --agent analytics_manager
/tmp/tgs-marketing-preview/bin/python -B -m unittest discover -s integrations/marketing-preview -v
```

Laravel operators in local, testing, or staging can explicitly opt in:

```sh
cd backend
MARKETING_PREVIEW_ENABLED=true MARKETING_PREVIEW_PYTHON=/tmp/tgs-marketing-preview/bin/python \
  php artisan agents:capability-preview smm_manager --publisher=trypost
```

The Laravel command checks the existing registry for the owner and passes no business credentials to the companion. It is a manual command, not part of the scheduler. The original publishing, outreach, and SEO workflows have no dependency on it. If the companion cannot run, it reports an error and leaves those workflows alone. Every successful result is review-only. No payload in this repository is authorization to publish or send.

### Automated verification

`bash scripts/ci-portable.sh marketing-preview-test` runs the offline companion checks and the genuine local Crawl4AI test in separate temporary environments. GitHub CI selects this job for companion and agent changes. Azure's manual validation pipeline uses the same command and requires the exact reviewed commit before running. Neither job uses provider credentials, publishes posts, sends outreach, or deploys.

## Research with actual Crawl4AI

Use the separate dependency lock and run only on public HTML that an existing agent already fetched or an operator explicitly approves. The companion does not fetch the URL. If no snapshot is passed, it uses a built-in synthetic page. A source URL is a provenance label, not an independently verified claim.

```sh
python3 -m venv /tmp/tgs-crawl4ai-preview
/tmp/tgs-crawl4ai-preview/bin/python -m pip install -r integrations/marketing-preview/requirements-crawl4ai.lock
/tmp/tgs-crawl4ai-preview/bin/python -B integrations/marketing-preview/extension_preview.py \
  --agent technical_seo --crawl4ai --snapshot-stdin < approved-snapshot.json
```

The JSON must have exactly `source_url` (HTTPS, without credentials, query or fragment) and `html` (up to 256 KB). Use `--agent follow_up_sequencer` for a review-only draft, never a recipient, send, or deliverable. The library parses HTML in a separate subprocess with a temporary home and no inherited credentials. This preview uses neither a browser nor remote crawling. If the SDK is missing or rejects a snapshot, the output reports `existing_agent_fallback` and supplies no draft; the original agent remains in control.

## How each Instagram recommendation is used

[Original Instagram carousel](https://www.instagram.com/p/DgNDAAWkZKl/).

| Recommendation | Existing owner | Implemented in this preview / still gated |
|---|---|---|
| [LangGraph](https://github.com/langchain-ai/langgraph) | SMM Manager, Social Autopilot | Runs the local prepare/review graph over the existing campaign library and proof checks. No additional scheduler. |
| [n8n](https://github.com/n8n-io/n8n) | Operations, Integration Health | Builds an inactive importable manual review workflow. Its JavaScript is tested locally. No n8n server imported it, and no schedules or credentials are active. Check [use-case licensing](https://support.n8n.io/article/can-i-use-your-license-for-my-use-case) before offering it to clients. |
| [Crawl4AI](https://github.com/unclecode/crawl4ai) | Competitor Intel, SEO Manager, Technical SEO; review drafts for Outreach | Executes the genuine local HTML parser with an isolated optional runtime. Extracts title, first heading and description, labels snapshot provenance and leaves the existing fetch/validation path alone. No live sites crawled. |
| [Marketing Skills](https://github.com/coreyhaines31/marketingskills) | Content and SEO | Reviewed and adapted buyer, intent and added-value checks in the editorial policy. No remote skills installed. |
| [Social Media Skills](https://github.com/pavelhov/social-media-skills) | SMM and Outreach review | Reviewed and adapted claim verification and sourcing before review. No third-party publisher activated. |
| [Repomix](https://github.com/yamadashy/repomix) | Editorial context | Packs only the audited local policy from an isolated temporary directory; default secret scan retained. No project or client folders uploaded. |
| [ComfyUI](https://github.com/Comfy-Org/ComfyUI) | SMM creative review | Explicit loopback-only synthetic image job and status probe, tested against an HTTP fixture. No GPU/model worker has been verified. Never expose the service to the internet. |
| [Remotion](https://github.com/remotion-dev/remotion) | Social creative review | Added a vertical draft composition and props generator. Real rendering remains unverified; confirm [license eligibility](https://www.remotion.dev/docs/license/pricing) before use. Keep FFmpeg as the existing renderer. |
| [Postiz](https://github.com/gitroomhq/postiz-app) | Social Scheduler | Builds one draft API payload with a dummy account; never dispatches. Verify licensing and account support in staging before selecting a missing channel. |
| [TryPost](https://github.com/trypostit/trypost) | Social Scheduler | Alternative draft API payload, also never dispatched. Selecting one does not schedule a duplicate through the other. |
| [Metabase](https://github.com/metabase/metabase) | Analytics Manager | Native SQL for read-only per-agent and day aggregates, tested on synthetic PostgreSQL rows. No Metabase instance or production database connected. Validate tenant boundaries and [license](https://www.metabase.com/license) before reporting to clients. |
| [Langfuse](https://github.com/langfuse/langfuse) | Integration Health | OpenTelemetry trace-shaped preview using an allowlist of anonymous timing/status fields. No prompt, recipient, contact detail, token, or trace export. No Langfuse instance connected. |

### Optional creative probe

After independently verifying the exact local ComfyUI instance, an operator may run:

```sh
/tmp/tgs-marketing-preview/bin/python -B integrations/marketing-preview/extension_preview.py \
  --agent smm_manager --comfy-endpoint http://127.0.0.1:8188
```

This explicitly queues one fixed synthetic image on that local instance, then a separate invocation with `--comfy-prompt-id` can read its status. No downloads or arbitrary workflow graphs. For Remotion, use the generated `social.remotion.props` and the checked-in composition only in an eligible development environment. The preview does not render or install Remotion itself.

### Before anything goes live

1. Review SEO and draft quality using permissioned snapshots and compare against the existing agents. No production page edits or outreach from this preview.
2. Verify actual staging services and applicable licenses. Validate default-off behavior, resource caps, failure fallback, read-only analytics, and trace redaction.
3. For publishing, keep one authority per channel and the current approval gate. Reconcile unknown outcomes before retries. Never enable Postiz and TryPost for the same post. No publisher tokens are needed for this draft.
4. Roll back by disabling the companion flag (or omitting the preview command). No migrations, schedules, or agent replacements need reversal.
