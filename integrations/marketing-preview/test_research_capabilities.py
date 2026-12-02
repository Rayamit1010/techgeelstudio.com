from importlib.util import find_spec
import json
import os
import subprocess
import unittest
from unittest.mock import patch

from research_capabilities import research_preview


class ResearchCapabilityTests(unittest.TestCase):
    def test_synthetic_outreach_is_review_only_and_has_provenance(self):
        result = research_preview(mode="outreach")
        self.assertEqual(result["source_type"], "synthetic_fixture")
        self.assertRegex(result["html_sha256"], r"^[a-f0-9]{64}$")
        self.assertFalse(result["source_independently_verified"])
        self.assertFalse(result["ready_to_send"])
        self.assertIn("meta description", result["draft"]["body"])
        self.assertIsNone(research_preview(mode="seo")["draft"])

    def test_snapshot_is_passed_to_isolated_parser_without_credentials(self):
        snapshot = {"source_url": "https://example.com/services", "html": "<html>fixture</html>"}
        fields = [{"title": "Example", "description": "Book a review", "h1": "Review", "extra": "ignore"}]
        result = subprocess.CompletedProcess([], 0, json.dumps(fields), "")
        with patch("research_capabilities.subprocess.run", return_value=result) as run, \
             patch.dict(os.environ, {"OPENAI_API_KEY": "fixture"}):
            report = research_preview(mode="outreach", snapshot=snapshot, use_crawl4ai=True)
        args, kwargs = run.call_args
        self.assertEqual(args[0][1:4], ["-I", "-B", "-c"])
        envelope = json.loads(kwargs["input"])
        self.assertEqual(envelope["source"], snapshot["source_url"])
        self.assertEqual(envelope["html"], snapshot["html"])
        self.assertEqual(envelope["schema"]["baseSelector"], "html")
        self.assertEqual(kwargs["env"]["PYTHON_DOTENV_DISABLED"], "1")
        self.assertNotIn("OPENAI_API_KEY", kwargs["env"])
        self.assertEqual(report["source_type"], "existing_agent_snapshot")
        self.assertEqual(report["provider"], "crawl4ai")
        self.assertFalse(report["live_fetch"])
        self.assertEqual(len(report["source_observations"]), 3)
        self.assertIsNone(report["draft"])

    def test_existing_workflow_keeps_control_if_provider_unavailable(self):
        snapshot = {"source_url": "https://example.com/services", "html": "<html></html>"}
        self.assertEqual(research_preview(snapshot=snapshot)["reason"], "opt_in_required")
        with patch("research_capabilities._crawl4ai_fields", side_effect=ImportError):
            report = research_preview(snapshot=snapshot, use_crawl4ai=True)
        self.assertEqual(report["status"], "existing_agent_fallback")
        self.assertEqual(report["reason"], "sdk_unavailable")
        self.assertIsNone(report["draft"])

    def test_snapshot_rejects_secret_url_components_and_large_inputs(self):
        for url in ("file:///tmp/example", "https://u:p@example.com", "https://example.com/?key=x",
                    "https://example.com/#secret", "https://example.com/unsafe path"):
            with self.subTest(url=url), self.assertRaises(ValueError):
                research_preview(snapshot={"source_url": url, "html": "<html></html>"})
        with self.assertRaises(ValueError):
            research_preview(snapshot={"source_url": "https://example.com", "html": "x" * 256_001})

    @unittest.skipUnless(find_spec("crawl4ai"), "optional Crawl4AI SDK not installed")
    def test_actual_sdk_extracts_the_same_fields_from_local_html(self):
        result = research_preview(use_crawl4ai=True)
        self.assertEqual(result["provider"], "crawl4ai")
        self.assertEqual(result["status"], "review_only")
        self.assertEqual(result["source_observations"], research_preview()["source_observations"])
