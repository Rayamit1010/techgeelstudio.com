from pathlib import Path
import json
import subprocess
import sys
import unittest
from unittest.mock import patch

from extension_preview import run_extension

HERE = Path(__file__).resolve().parent


class ExtensionPreviewTests(unittest.TestCase):
    def test_current_agents_keep_ownership_and_have_no_outbound_actions(self):
        for agent, section in (("smm_manager", "social"), ("seo_manager", "research"),
                               ("follow_up_sequencer", "research"), ("analytics_manager", "operations")):
            with self.subTest(agent=agent):
                result = run_extension(agent)
                self.assertEqual(result["agent"], agent)
                self.assertTrue(result["existing_agent_remains_in_control"])
                self.assertEqual(result["status"], "needs_review")
                self.assertFalse(result["publishable"])
                self.assertFalse(result["sendable"])
                self.assertIn(section, result)

    def test_options_are_scoped_to_existing_owners(self):
        for kwargs in ({"publisher": "postiz"}, {"comfy_endpoint": "http://127.0.0.1:8188"},
                       {"snapshot": {"source_url": "https://example.com/", "html": "<html></html>"}}):
            with self.subTest(kwargs=kwargs), self.assertRaises(ValueError):
                run_extension("analytics_manager", **kwargs)
        with self.assertRaises(ValueError):
            run_extension("new_replacement_agent")

    def test_existing_fallback_is_reported_not_presented_as_success(self):
        with patch("research_capabilities._crawl4ai_fields", side_effect=ImportError):
            result = run_extension("seo_manager", crawl4ai=True)
        self.assertEqual(result["status"], "existing_agent_fallback")
        self.assertIsNone(result["research"]["draft"])

    def test_cli_rejects_a_malformed_snapshot(self):
        result = subprocess.run([sys.executable, "-B", str(HERE / "extension_preview.py"),
                                 "--agent", "seo_manager", "--snapshot-stdin"],
                                input="[]", text=True, capture_output=True, check=False, timeout=5)
        self.assertEqual(result.returncode, 1)
        self.assertFalse(result.stdout)
        self.assertIn("No social post or outreach was sent", result.stderr)

    def test_cli_reports_exact_agent_draft_envelope(self):
        result = subprocess.run([sys.executable, "-B", str(HERE / "extension_preview.py"),
                                 "--agent", "content_manager"],
                                text=True, capture_output=True, check=True, timeout=8)
        data = json.loads(result.stdout)
        self.assertEqual(data["agent"], "content_manager")
        self.assertEqual(data["research"]["mode"], "outreach")
        self.assertFalse(data["sendable"])
