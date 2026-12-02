import json
import os
import sqlite3
import subprocess
import unittest

from ops_capabilities import OWNERS, build_ops_preview, workflow_preview


class OpsPreviewTests(unittest.TestCase):
    def test_bundle_is_capture_only_for_each_existing_owner(self):
        for owner in OWNERS:
            with self.subTest(owner=owner):
                result = build_ops_preview(owner)
                self.assertEqual(result["owner"], owner)
                for side_effect in ("publishes", "sends_outreach", "exports_traces"):
                    self.assertIs(result[side_effect], False)

    def test_rejects_arbitrary_identifiers_and_json_injection(self):
        for value in (None, False, {}, "customer@example.invalid", "seo_manager'; DROP"):
            with self.subTest(value=value), self.assertRaises(ValueError):
                build_ops_preview(value)

    def test_inactive_workflow_contains_only_manual_trigger_and_pure_code(self):
        workflow = workflow_preview("lead_nurture")
        self.assertIs(workflow["active"], False)
        self.assertEqual([node["type"] for node in workflow["nodes"]],
                         ["n8n-nodes-base.manualTrigger", "n8n-nodes-base.code"])
        self.assertTrue(all("credentials" not in node for node in workflow["nodes"]))
        self.assertEqual(workflow["connections"][workflow["nodes"][0]["name"]]["main"][0][0]["node"],
                         workflow["nodes"][1]["name"])
        code = workflow["nodes"][1]["parameters"]["jsCode"]
        cmd = ["node", "-e", "process.stdout.write(JSON.stringify((() => { " + code + " })()))"]
        output = json.loads(subprocess.check_output(cmd, text=True, timeout=10,
                                                   env={"PATH": os.environ.get("PATH", os.defpath)}))
        self.assertEqual(output[0]["json"]["owner"], "lead_nurture")
        self.assertEqual(output[0]["json"]["review"], "hold_for_owner")
        self.assertIs(output[0]["json"]["authorization"], False)

    def test_native_query_returns_only_expected_aggregates_in_read_only_db(self):
        spec = build_ops_preview()["metabase"]
        with sqlite3.connect(":memory:") as db:
            db.execute("PRAGMA query_only = true")
            rows = db.execute(spec["query"]).fetchall()
        self.assertEqual(rows, [
            ("2026-12-01", "seo_manager", 1, 1, 0, 0, 300.0),
            ("2026-12-01", "smm_manager", 2, 0, 1, 1, 87.5),
            ("2026-12-02", "lead_nurture", 2, 1, 1, 0, 125.0),
        ])

    def test_langfuse_v4_contract_omits_raw_content_credentials_and_ids(self):
        trace = build_ops_preview()["langfuse"]
        self.assertEqual(trace["path"], "/api/public/otel/v1/traces")
        self.assertEqual(trace["method"], "POST")
        self.assertEqual(trace["headers"], {
            "Content-Type": "application/json", "x-langfuse-ingestion-version": "4",
        })
        span = trace["body"]["resourceSpans"][0]["scopeSpans"][0]["spans"][0]
        self.assertRegex(span["traceId"], r"^[a-f0-9]{32}$")
        self.assertRegex(span["spanId"], r"^[a-f0-9]{16}$")
        self.assertEqual(int(span["endTimeUnixNano"]) - int(span["startTimeUnixNano"]), 125_000_000)
        self.assertEqual({item["key"] for item in span["attributes"]},
                         {"tgs.agent.owner", "tgs.run.outcome", "tgs.synthetic"})


if __name__ == "__main__":
    unittest.main()
