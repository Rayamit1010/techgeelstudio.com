"""Offline Hostinger cron-wrapper tests. Never contact production."""
import fcntl
import os
from pathlib import Path
import subprocess
import tempfile
import unittest

WRAPPER = Path(__file__).resolve().parents[1] / "scripts/hostinger/run-smoke.sh"

class WrapperTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix="tgs-wrapper-")
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.state = self.root / "private-state"
        self.state.mkdir(mode=0o700)
        self.node = self.root / "fake-node"
        self.node.write_text('#!/bin/sh\nif [ "$1" = "-e" ]; then exit 0; fi\necho "FAKE CHECK"\nexit "${TEST_NODE_STATUS:-0}"\n')
        self.node.chmod(0o700)
        self.env = dict(os.environ, TGS_NODE_BIN=str(self.node), TGS_MONITOR_STATE_DIR=str(self.state))
        self.env.pop("TEST_NODE_STATUS", None)

    def run_wrapper(self, **overrides):
        result = subprocess.run(["bash", str(WRAPPER)], env=dict(self.env, **overrides), capture_output=True, text=True, timeout=5)
        return result.returncode, result.stdout + result.stderr

    def test_success(self):
        code, output = self.run_wrapper()
        self.assertEqual(code, 0)
        self.assertIn("FAKE CHECK", output)
        self.assertEqual((self.state / "production-smoke.lock").stat().st_mode & 0o777, 0o600)

    def test_check_failure_propagates(self):
        code, output = self.run_wrapper(TEST_NODE_STATUS="1")
        self.assertEqual(code, 1)
        self.assertIn("FAIL Hostinger", output)

    def test_overlapping_run_does_not_start_check(self):
        with (self.state / "production-smoke.lock").open("w") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            code, output = self.run_wrapper()
        self.assertEqual(code, 0)
        self.assertIn("SKIP", output)
        self.assertNotIn("FAKE CHECK", output)

    def test_timeout_propagates(self):
        bin_dir = self.root / "bin"
        bin_dir.mkdir()
        timeout = bin_dir / "timeout"
        timeout.write_text("#!/bin/sh\nexit 124\n")
        timeout.chmod(0o700)
        code, output = self.run_wrapper(PATH=str(bin_dir) + os.pathsep + os.environ["PATH"])
        self.assertEqual(code, 124)
        self.assertIn("FAIL", output)

    def test_public_directory_is_rejected(self):
        state = self.root / "public_html" / "state"
        state.mkdir(parents=True, mode=0o700)
        code, output = self.run_wrapper(TGS_MONITOR_STATE_DIR=str(state))
        self.assertEqual(code, 2)
        self.assertIn("outside public_html", output)

    def test_state_permissions_are_required(self):
        self.state.chmod(0o755)
        code, output = self.run_wrapper()
        self.assertEqual(code, 2)
        self.assertIn("mode 700", output)

    def test_symlink_state_rejected(self):
        link = self.root / "link"
        link.symlink_to(self.state, target_is_directory=True)
        self.assertEqual(self.run_wrapper(TGS_MONITOR_STATE_DIR=str(link))[0], 2)

    def test_missing_state_rejected(self):
        self.env.pop("TGS_MONITOR_STATE_DIR")
        self.assertNotEqual(self.run_wrapper()[0], 0)

    def test_missing_node_rejected(self):
        self.assertEqual(self.run_wrapper(TGS_NODE_BIN=str(self.root / "absent"))[0], 2)

if __name__ == "__main__":
    unittest.main()
