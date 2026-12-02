import json
from http.server import BaseHTTPRequestHandler, HTTPServer
from threading import Thread
import unittest
from unittest.mock import patch

from social_capabilities import comfy_local_preview, comfy_preview_status, social_preview

PROMPT = "45044750-e768-4bef-9a68-f4bdfd2d319e"
DRAFT = {"headline": " A useful test ", "information_gain": "Check one thing",
         "linkedin_draft": "Illustrative draft.\nRead more.", "quality_issues": []}


class SocialCapabilityTests(unittest.TestCase):
    def test_render_and_publisher_payloads_are_drafts_and_do_not_connect(self):
        with patch("social_capabilities.HTTPConnection") as connect:
            for provider, path in {"postiz": "/public/v1/posts", "trypost": "/api/posts"}.items():
                report = social_preview(DRAFT, publisher=provider)
                self.assertEqual(report["owner"], "social_autopilot")
                self.assertFalse(report["publishable"])
                self.assertFalse(report["network_used"])
                self.assertEqual(report["remotion"]["props"]["headline"], "A useful test")
                request = report["publisher"]["request"]
                self.assertEqual(request["path"], path)
                self.assertEqual(request["body"]["type" if provider == "postiz" else "status"], "draft")
                self.assertNotIn("queue", request["body"])
            self.assertIsNone(social_preview(DRAFT)["publisher"])
            connect.assert_not_called()

    def test_invalid_draft_and_multiple_providers_are_not_allowed(self):
        with self.assertRaises(ValueError):
            social_preview(DRAFT, publisher=("postiz", "trypost"))
        with self.assertRaises(ValueError):
            social_preview(dict(DRAFT, quality_issues=["Unsupported result"]))

    def test_non_literal_loopback_addresses_and_credentials_are_rejected(self):
        with patch("social_capabilities.HTTPConnection") as connect:
            for endpoint in ("https://127.0.0.1:8188", "http://localhost:8188",
                             "http://192.0.2.10:8188", "http://127.0.0.1:8188/?key=x",
                             "http://127.0.0.1:8188/api", "http://u@127.0.0.1:8188"):
                with self.subTest(endpoint=endpoint), self.assertRaises(ValueError):
                    comfy_local_preview(endpoint)
            connect.assert_not_called()

    def test_fixed_comfy_graph_and_status_against_loopback_fixture(self):
        seen = []

        class Fixture(BaseHTTPRequestHandler):
            def do_POST(self):
                seen.append((self.path, json.loads(self.rfile.read(int(self.headers["Content-Length"])))))
                self.reply({"prompt_id": PROMPT})

            def do_GET(self):
                seen.append((self.path, None))
                self.reply({PROMPT: {"status": {"status_str": "success", "completed": True},
                                    "outputs": {"2": {"images": [{"type": "temp"}]}}}})

            def reply(self, content):
                self.send_response(200)
                self.end_headers()
                self.wfile.write(json.dumps(content).encode())

            def log_message(self, *args):
                pass

        with HTTPServer(("127.0.0.1", 0), Fixture) as server:
            thread = Thread(target=server.serve_forever, daemon=True)
            thread.start()
            endpoint = f"http://127.0.0.1:{server.server_port}"
            try:
                self.assertEqual(comfy_local_preview(endpoint)["prompt_id"], PROMPT)
                self.assertEqual(comfy_preview_status(endpoint, PROMPT)["status"], "completed_temp_image")
            finally:
                server.shutdown()
                thread.join()
        self.assertEqual(seen[0][0], "/prompt")
        graph = seen[0][1]["prompt"]
        self.assertEqual({node["class_type"] for node in graph.values()}, {"EmptyImage", "PreviewImage"})
        self.assertEqual(seen[1][0], f"/history/{PROMPT}")
