import os
import socket
import subprocess
import unittest
from unittest.mock import patch

from preview import hold_for_review, run_preview


class MarketingPreviewTests(unittest.TestCase):
    def test_existing_campaigns_are_drafts_only(self):
        with patch.object(socket.socket, "connect", side_effect=AssertionError("Network denied")):
            for service in ("seo", "ppc", "web", "automation", "social", "content", "email", "design"):
                for audience in ("b2b", "b2c"):
                    with self.subTest(service=service, audience=audience):
                        result = run_preview(service, audience)
                        self.assertEqual(result["review"], "needs_editor_review")
                        self.assertIs(result["publishable"], False)
                        draft = result["draft"]
                        self.assertEqual(draft["evidence"]["verified_claims"], 0)
                        self.assertEqual(draft["audience"], audience)
                        self.assertIn("Illustrative process", draft["linkedin_draft"])
                        self.assertIn("TechGeekStudio", draft["brand_brief"])
                        self.assertRegex(result["context_digest"], r"^[a-f0-9]{64}$")

    def test_bad_draft_cannot_pass_review(self):
        result = hold_for_review({"draft": {"quality_issues": ["Unsupported claim"]}})
        self.assertEqual(result["review"], "draft_rejected")
        self.assertIs(result["publishable"], False)
        self.assertIn("primary source", " ".join(result["checklist"]))

    def test_child_does_not_get_tokens(self):
        real_run = subprocess.run
        with patch.dict(os.environ, {"FB_TOKEN": "fixture", "OPENROUTER_API_KEY": "fixture"}), \
             patch("preview.subprocess.run", wraps=real_run) as calls:
            run_preview("seo", "b2b")
        self.assertEqual(len(calls.call_args_list), 2)
        for call in calls.call_args_list:
            self.assertNotIn("FB_TOKEN", call.kwargs["env"])
            self.assertNotIn("OPENROUTER_API_KEY", call.kwargs["env"])
        self.assertEqual(set(calls.call_args.kwargs["env"]), {"PATH"})

    def test_repomix_rejects_unexpected_file_list(self):
        fake = subprocess.CompletedProcess([], 0, '{"files":{"elsewhere.txt":"not allowed"}}', "")
        with patch("preview.subprocess.run", return_value=fake):
            with self.assertRaisesRegex(ValueError, "exact allowlisted policy"):
                run_preview("seo", "b2b")

    def test_unknown_campaign_fails_closed(self):
        with self.assertRaises(subprocess.CalledProcessError):
            run_preview("not-a-campaign", "b2b")


if __name__ == "__main__":
    unittest.main()
