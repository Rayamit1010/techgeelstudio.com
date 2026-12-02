"""Opt-in companion for existing agents. This program never runs an agent job."""
import argparse
import json
import sys


SOCIAL_OWNERS = ("smm_manager", "social_scheduler", "social_auto_publish")
SEO_OWNERS = ("seo_manager", "competitor_intel", "technical_seo")
OUTREACH_OWNERS = ("content_manager", "follow_up_sequencer")
OPS_OWNERS = ("analytics_manager", "integration_health")
OWNER_KEYS = SOCIAL_OWNERS + SEO_OWNERS + OUTREACH_OWNERS + OPS_OWNERS


def run_extension(owner, *, service="automation", audience="b2b",
                  publisher=None, crawl4ai=False, snapshot=None, comfy_endpoint=None, comfy_prompt_id=None):
    if owner not in OWNER_KEYS:
        raise ValueError("Unknown agent owner.")
    if publisher is not None and owner not in SOCIAL_OWNERS:
        raise ValueError("Publisher preview is available only for social agents.")
    if (crawl4ai or snapshot is not None) and owner not in SEO_OWNERS + OUTREACH_OWNERS:
        raise ValueError("Crawl4AI is available only for research and outreach.")
    if (comfy_endpoint or comfy_prompt_id) and (owner not in SOCIAL_OWNERS or not comfy_endpoint):
        raise ValueError("ComfyUI requires a local endpoint and a social owner.")

    response = {
        "agent": owner,
        "mode": "local_preview",
        "existing_agent_remains_in_control": True,
        "publishable": False,
        "sendable": False,
    }
    if owner in SOCIAL_OWNERS:
        from preview import run_preview
        from social_capabilities import comfy_local_preview, comfy_preview_status, social_preview

        editorial = run_preview(service, audience)
        response["editorial"] = editorial
        if editorial["review"] != "needs_editor_review":
            return {**response, "status": "draft_rejected"}
        response["social"] = social_preview(editorial["draft"], publisher=publisher)
        if comfy_endpoint:
            response["comfy_probe"] = (
                comfy_preview_status(comfy_endpoint, comfy_prompt_id) if comfy_prompt_id
                else comfy_local_preview(comfy_endpoint)
            )
    elif owner in SEO_OWNERS + OUTREACH_OWNERS:
        from research_capabilities import research_preview

        mode = "seo" if owner in SEO_OWNERS else "outreach"
        response["research"] = research_preview(mode=mode, use_crawl4ai=crawl4ai, snapshot=snapshot)
        if response["research"]["status"] == "existing_agent_fallback":
            return {**response, "status": "existing_agent_fallback"}
    else:
        from ops_capabilities import build_ops_preview

        response["operations"] = build_ops_preview(owner=owner)
    return {**response, "status": "needs_review"}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--agent", choices=OWNER_KEYS, required=True)
    parser.add_argument("--service", default="automation",
                        choices=("seo", "ppc", "web", "automation", "social", "content", "email", "design"))
    parser.add_argument("--audience", default="b2b", choices=("b2b", "b2c"))
    parser.add_argument("--publisher", choices=("postiz", "trypost"), default=None,
                        help="Build one API-shaped preview only; never send it.")
    parser.add_argument("--crawl4ai", action="store_true",
                        help="Use the optional installed library for local HTML extraction.")
    parser.add_argument("--snapshot-stdin", action="store_true",
                        help="Read one JSON object {source_url,html} captured by an existing research agent.")
    parser.add_argument("--comfy-endpoint", help="Explicit loopback ComfyUI URL for a synthetic image probe.")
    parser.add_argument("--comfy-prompt-id", help="Read status instead of requesting a synthetic image.")
    args = parser.parse_args()
    try:
        snapshot = None
        if args.snapshot_stdin:
            raw = sys.stdin.buffer.read(1_600_001)
            if len(raw) > 1_600_000:
                raise ValueError("Snapshot envelope is too large.")
            snapshot = json.loads(raw)
            if not isinstance(snapshot, dict):
                raise ValueError("Snapshot envelope must be an object.")

        result = run_extension(args.agent, service=args.service, audience=args.audience,
                               publisher=args.publisher, crawl4ai=args.crawl4ai, snapshot=snapshot,
                               comfy_endpoint=args.comfy_endpoint, comfy_prompt_id=args.comfy_prompt_id)
    except Exception:
        # Hide subprocess stderr, payloads and optional environment details.
        # Existing jobs don't depend on this command and continue unchanged.
        parser.exit(1, "Capability preview unavailable. No social post or outreach was sent.\n")
    print(json.dumps(result, indent=2, ensure_ascii=False))
    return int(result["status"] != "needs_review")


if __name__ == "__main__":
    raise SystemExit(main())
