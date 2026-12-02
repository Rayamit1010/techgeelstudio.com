"""Read-only Crawl4AI snapshot enrichment. No URL fetching or outreach sending."""
from hashlib import sha256
import json
import os
import re
import subprocess
import sys
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

_FIXTURE_URL = "https://studio.example/services/web-design"
_FIXTURE_HTML = """<!doctype html><html lang="en"><head><title>Website Design | Example Studio</title></head><body><main><h1>Websites for Local Businesses</h1></main></body></html>"""
_FIXTURE_FIELDS = {"title": "Website Design | Example Studio", "h1": "Websites for Local Businesses"}
_SCHEMA = {
    "name": "On-page review signals", "baseSelector": "html",
    "fields": [
        {"name": "title", "selector": "head title", "type": "text"},
        {"name": "description", "selector": "head meta[name=description]", "type": "attribute", "attribute": "content"},
        {"name": "h1", "selector": "body h1", "type": "text"},
    ],
}
_NEXT_STEPS = {
    "title": "Write a page title that reflects the service and the buyer's search intent.",
    "description": "Review whether a short, page-specific meta description would clarify the search snippet.",
    "h1": "Review whether one clear top-level heading would explain the page's purpose.",
}


def _source_url(value):
    message = "Use an HTTPS source label without query, fragment, or credentials."
    if not isinstance(value, str) or len(value) > 320 or re.search(r"[\s\\]", value):
        raise ValueError(message)
    u = urlsplit(value)
    if (u.scheme != "https" or not u.hostname or not re.fullmatch(r"[a-zA-Z0-9.-]+", u.netloc)
            or "?" in value or "#" in value):
        raise ValueError(message)
    return value


# Python's audit hook is a regression guard, not a general security sandbox.
# This worker only executes the pinned SDK's local CSS extraction API.
_WORKER = r"""
import json, sys
blocked = []
def no_external_action(event, args):
    # urllib3 probes IPv6 support with a local ephemeral bind during import.
    if event == "socket.bind" and args[1] == ("::1", 0):
        return
    if event in {"socket.connect", "socket.bind", "socket.sendto", "socket.getaddrinfo",
                 "socket.gethostbyname", "socket.gethostbyaddr", "subprocess.Popen", "os.system"}:
        blocked.append(event)
        raise RuntimeError("External actions are disabled")
sys.addaudithook(no_external_action)
try:
    from crawl4ai.extraction_strategy import JsonCssExtractionStrategy
except ImportError:
    sys.exit(42)
request = json.load(sys.stdin)
records = JsonCssExtractionStrategy(request["schema"], verbose=False).extract(request["source"], request["html"])
if blocked:
    sys.exit(1)
print(json.dumps(records))
"""


def _crawl4ai_fields(html, source):
    with TemporaryDirectory(prefix="tgs-crawl4ai-") as directory:
        result = subprocess.run(
            [sys.executable, "-I", "-B", "-c", _WORKER],
            input=json.dumps({"schema": _SCHEMA, "source": source, "html": html}),
            capture_output=True, encoding="utf-8", timeout=25, cwd=directory,
            env={"HOME": directory, "USERPROFILE": directory, "PATH": os.defpath,
                 "CRAWL4_AI_BASE_DIRECTORY": directory, "PYTHON_DOTENV_DISABLED": "1",
                 "LITELLM_LOCAL_MODEL_COST_MAP": "True"},
        )
    if result.returncode == 42:
        raise ImportError("Optional Crawl4AI SDK unavailable.")
    if result.returncode != 0:
        raise ValueError("Local snapshot extraction failed.")
    records = json.loads(result.stdout)
    if not isinstance(records, list) or len(records) != 1 or not isinstance(records[0], dict):
        raise ValueError("Snapshot did not yield one structured page record.")
    return {key: " ".join(re.sub(r"[\x00-\x1f\x7f]", " ", records[0][key]).split())[:240]
            for key in _NEXT_STEPS if isinstance(records[0].get(key), str)}


def research_preview(*, mode="seo", use_crawl4ai=False, snapshot=None):
    """Preview a synthetic example or an explicit {source_url, html} snapshot."""
    if mode not in {"seo", "outreach"}:
        raise ValueError("Choose seo or outreach.")
    fixture = snapshot is None
    if fixture:
        html, source = _FIXTURE_HTML, _FIXTURE_URL
    else:
        if not isinstance(snapshot, dict) or set(snapshot) != {"source_url", "html"}:
            raise ValueError("Snapshot must contain exactly source_url and html.")
        source = _source_url(snapshot["source_url"])
        html = snapshot["html"]
        if not isinstance(html, str) or not html.strip() or len(html.encode("utf-8")) > 256_000:
            raise ValueError("Snapshot HTML must be nonempty and at most 256 KB.")
    base = {
        "mode": mode, "source_url": source, "html_sha256": sha256(html.encode("utf-8")).hexdigest(),
        "source_type": "synthetic_fixture" if fixture else "existing_agent_snapshot",
        "live_fetch": False, "source_independently_verified": False,
        "ready_to_send": False, "requires_editor_review": True,
    }
    if use_crawl4ai:
        try:
            fields = _crawl4ai_fields(html, source)
        except Exception as exc:
            return {**base, "provider": "crawl4ai", "status": "existing_agent_fallback",
                    "reason": "sdk_unavailable" if isinstance(exc, ImportError) else "extraction_failed",
                    "source_observations": [], "draft": None}
        provider = "crawl4ai"
    elif fixture:
        fields, provider = _FIXTURE_FIELDS, "fixture"
    else:
        return {**base, "provider": None, "status": "existing_agent_fallback",
                "reason": "opt_in_required", "source_observations": [], "draft": None}
    observations = [
        {"field": key, "value": fields.get(key) or None,
         "status": "present_in_snapshot" if fields.get(key) else "not_detected_in_snapshot"}
        for key in _NEXT_STEPS
    ]
    recommendations = [_NEXT_STEPS[x["field"]] for x in observations if x["value"] is None]
    result = {**base, "provider": provider, "status": "review_only",
              "source_observations": observations, "recommendations": recommendations, "draft": None}
    if mode == "outreach" and recommendations:
        result["draft"] = {
            "subject": "A quick website clarity suggestion",
            "body": "Hi there,\n\nI had a small suggestion for making your service page easier to find and understand: "
                    + recommendations[0][0].lower() + recommendations[0][1:].rstrip(".")
                    + ". Would a short example be useful?\n\nAmit, TechGeekStudio",
            "review_notes": ["Confirm the observation on the current public page before any outreach.",
                             "No contact details were collected; this draft is not approved to send."],
        }
    return result
