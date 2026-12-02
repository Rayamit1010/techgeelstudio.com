"""Operator-only preview artifacts, not a sender, approver, exporter or scheduler."""

import json
from pathlib import Path
from typing import Final

FIXTURES = Path(__file__).resolve().parent / "ops-fixtures"
OWNERS: Final = frozenset({
    "smm_manager",
    "social_scheduler",
    "content_manager",
    "seo_manager",
    "competitor_intel",
    "lead_nurture",
    "follow_up_sequencer",
    "analytics_manager",
    "integration_health",
    "operations_manager",
})
N8N_TRIGGER: Final = "Preview Manually"
N8N_REVIEW: Final = "Show Review Handoff"
LANGFUSE_TRACE_PATH: Final = "/api/public/otel/v1/traces"
OTLP_HEADERS: Final = {
    "Content-Type": "application/json",
    "x-langfuse-ingestion-version": "4",
}


def _owner(value: str) -> str:
    if type(value) is not str or value not in OWNERS:
        raise ValueError("Choose an existing supported agent owner.")
    return value


def workflow_preview(owner: str) -> dict:
    """Exportable n8n JSON: a manual trigger and pure in-memory Code node."""
    result = {
        "mode": "synthetic_preview",
        "owner": _owner(owner),
        "review": "hold_for_owner",
        "authorization": False,
        "next_step": "Review in the existing TechGeekStudio agent workflow.",
    }
    return {
        "name": "TechGeekStudio internal approval handoff preview",
        "active": False,
        "nodes": [
            {
                "id": "d5533415-c022-4e36-9f67-325794279acf",
                "name": N8N_TRIGGER,
                "type": "n8n-nodes-base.manualTrigger",
                "typeVersion": 1,
                "position": [0, 0],
                "parameters": {},
            },
            {
                "id": "80ccab6f-975f-466b-9acf-6b888d094c92",
                "name": N8N_REVIEW,
                "type": "n8n-nodes-base.code",
                "typeVersion": 2,
                "position": [240, 0],
                "parameters": {
                    "mode": "runOnceForAllItems",
                    "language": "javaScript",
                    "jsCode": "return [{json: " + json.dumps(result) + "}];",
                },
            },
        ],
        "connections": {N8N_TRIGGER: {"main": [[{"node": N8N_REVIEW, "type": "main", "index": 0}]]}},
        "settings": {"executionOrder": "v1"},
        "pinData": {},
    }


def metabase_preview() -> dict:
    """Read-only native query with no table access and no supplied parameters."""
    return {
        "name": "TechGeekStudio synthetic agent health",
        "source": "synthetic_fixture",
        "type": "native_sql",
        "database_dialect": "PostgreSQL",
        "query": (FIXTURES / "metabase-run-summary.sql").read_text(encoding="utf-8"),
        "production_owner": "analytics_manager",
    }


def langfuse_preview(owner: str) -> dict:
    """Prepare a single synthetic OTLP span. There is no transport or token."""
    attributes = [
        {"key": "tgs.agent.owner", "value": {"stringValue": _owner(owner)}},
        {"key": "tgs.run.outcome", "value": {"stringValue": "held_for_review"}},
        {"key": "tgs.synthetic", "value": {"boolValue": True}},
    ]
    span = {
        # Fixed test IDs and timing are intentionally not production trace IDs.
        "traceId": "00000000000000000000000000000001",
        "spanId": "0000000000000001",
        "name": "tgs.marketing.preview",
        "kind": 1,
        "startTimeUnixNano": "1796169600000000000",
        "endTimeUnixNano": "1796169600125000000",
        "attributes": attributes,
        "status": {"code": 1},
    }
    return {
        "mode": "synthetic_capture_only",
        "path": LANGFUSE_TRACE_PATH,
        "method": "POST",
        "headers": dict(OTLP_HEADERS),
        "body": {
            "resourceSpans": [{
                "resource": {"attributes": [{
                    "key": "service.name",
                    "value": {"stringValue": "tgs-marketing-preview"},
                }]},
                "scopeSpans": [{
                    "scope": {"name": "tgs.marketing.ops"},
                    "spans": [span],
                }],
            }],
        },
        "production_owner": "integration_health",
    }


def build_ops_preview(owner: str = "smm_manager") -> dict:
    return {
        "owner": _owner(owner),
        "n8n": workflow_preview(owner),
        "metabase": metabase_preview(),
        "langfuse": langfuse_preview(owner),
        "publishes": False,
        "sends_outreach": False,
        "exports_traces": False,
    }
