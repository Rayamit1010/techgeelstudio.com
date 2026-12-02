"""Optional creative tools and draft-only publisher previews; no live publishing."""
import ipaddress
import json
from datetime import datetime, timezone
from http.client import HTTPConnection, HTTPException
from urllib.parse import urlsplit
from uuid import UUID

_SOURCES = {
    "comfyui": "https://github.com/Comfy-Org/ComfyUI/blob/82994d9cb928d3d88cbf1c0e02d87a715aca6398/script_examples/basic_api_example.py",
    "remotion": "https://www.remotion.dev/docs/passing-props",
    "postiz": "https://github.com/gitroomhq/postiz-app/blob/55e3baa09559e128274357db5310feb42d3f6e52/apps/backend/src/public-api/routes/v1/public.integrations.controller.ts",
    "trypost": "https://github.com/trypostit/trypost/blob/cb0a706098520ca5f0e222b1c1d14e690bcbffb2/app/Support/Requests/Post/PostRequestRules.php",
}
_ALLOWED_PUBLISHERS = {"postiz", "trypost"}
_MAX_RESPONSE = 65536


def _line(value, limit):
    return " ".join(value.split())[:limit] if isinstance(value, str) else ""


def _draft_request(publisher, caption):
    # Never use real integration IDs, schedules, media IDs or credentials.
    if publisher == "postiz":
        return {
            "method": "POST", "path": "/public/v1/posts",
            "body": {"type": "draft", "date": datetime.now(timezone.utc).isoformat(timespec="milliseconds"),
                     "shortLink": False, "tags": [],
                     "posts": [{"integration": {"id": "tgs-fixture-channel"}, "settings": {},
                                "value": [{"content": caption, "image": []}]}]},
        }
    return {"method": "POST", "path": "/api/posts",
            "body": {"status": "draft", "content": caption,
                     "social_account_id": "00000000-0000-4000-8000-000000000001"}}


def social_preview(draft, *, publisher=None):
    """Build Remotion props and at most one synthetic publisher request."""
    if publisher is not None and (not isinstance(publisher, str) or publisher not in _ALLOWED_PUBLISHERS):
        raise ValueError("Choose exactly one of postiz or trypost.")
    headline = _line(draft.get("headline"), 90)
    raw_caption = draft.get("linkedin_draft")
    caption = raw_caption.strip()[:3000] if isinstance(raw_caption, str) else ""
    if not headline or not caption or draft.get("quality_issues"):
        raise ValueError("Only a valid Social Autopilot draft can be previewed.")
    return {
        "owner": "social_autopilot", "mode": "offline_preview", "publishable": False, "network_used": False,
        "comfyui": {"mode": "local_synthetic_probe_only", "source": _SOURCES["comfyui"]},
        "remotion": {
            "mode": "local_development_preview", "source": _SOURCES["remotion"],
            "composition": "TgsMarketingPreview", "entrypoint": "social-fixtures/remotion-preview.tsx",
            "props": {"headline": headline, "takeaway": _line(draft.get("information_gain"), 120)},
        },
        "publisher": None if publisher is None else {
            "provider": publisher, "mode": "fixture_not_dispatched", "source": _SOURCES[publisher],
            "request": _draft_request(publisher, caption),
        },
    }


def _loopback_address(endpoint):
    try:
        url = urlsplit(endpoint)
        address = ipaddress.ip_address(url.hostname or "")
        port = url.port
        if (url.scheme != "http" or not address.is_loopback or not port or
                url.username is not None or url.password is not None or
                url.path not in ("", "/") or url.query or url.fragment):
            raise ValueError
    except (AttributeError, TypeError, ValueError):
        raise ValueError("Use an explicit HTTP loopback IP and port for ComfyUI.") from None
    return str(address), port


def _comfy_json(address, port, method, path, payload=None):
    conn = HTTPConnection(address, port, timeout=3)
    try:
        body = json.dumps(payload).encode() if payload is not None else None
        conn.request(method, path, body=body, headers={"Content-Type": "application/json"})
        result = conn.getresponse()
        if result.status != 200:  # http.client cannot follow redirects.
            raise RuntimeError("ComfyUI preview did not return success.")
        data = result.read(_MAX_RESPONSE + 1)
        if len(data) > _MAX_RESPONSE:
            raise RuntimeError("ComfyUI preview returned an oversized response.")
        value = json.loads(data)
        if not isinstance(value, dict):
            raise RuntimeError("ComfyUI preview returned invalid JSON.")
        return value
    except (HTTPException, OSError, ValueError):
        raise RuntimeError("ComfyUI is unavailable or returned an invalid response.") from None
    finally:
        conn.close()


def comfy_local_preview(endpoint):
    """Explicit ComfyUI probe: fixed synthetic image, no model or custom nodes."""
    address, port = _loopback_address(endpoint)
    graph = {
        "1": {"class_type": "EmptyImage",
              "inputs": {"width": 256, "height": 256, "batch_size": 1, "color": 0x176A59}},
        "2": {"class_type": "PreviewImage", "inputs": {"images": ["1", 0]}},
    }
    result = _comfy_json(address, port, "POST", "/prompt", {"prompt": graph})
    try:
        prompt_id = str(UUID(str(result.get("prompt_id"))))
    except ValueError:
        raise RuntimeError("ComfyUI did not return a valid prompt ID.") from None
    return {"status": "queued_local_preview", "prompt_id": prompt_id, "publishable": False}


def comfy_preview_status(endpoint, prompt_id):
    """Read a synthetic job's status. Never download a returned file path."""
    address, port = _loopback_address(endpoint)
    try:
        safe_id = str(UUID(str(prompt_id)))
    except ValueError:
        raise ValueError("A ComfyUI prompt UUID is required.") from None
    result = _comfy_json(address, port, "GET", f"/history/{safe_id}")
    if safe_id not in result:
        return {"status": "pending", "publishable": False}
    record = result[safe_id]
    if not isinstance(record, dict) or not isinstance(record.get("status"), dict):
        raise RuntimeError("ComfyUI did not return a valid history record.")
    outcome = record["status"]
    if outcome.get("status_str") == "error":
        return {"status": "failed", "publishable": False}
    outputs = record.get("outputs")
    node = outputs.get("2") if isinstance(outputs, dict) else None
    images = node.get("images") if isinstance(node, dict) else None
    completed = (outcome.get("status_str") == "success" and outcome.get("completed") is True
                 and isinstance(images, list) and len(images) == 1
                 and isinstance(images[0], dict) and images[0].get("type") == "temp")
    return {"status": "completed_temp_image" if completed else "not_verified", "publishable": False}
