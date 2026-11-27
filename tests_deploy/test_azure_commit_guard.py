import os
import pathlib
import subprocess
import tempfile
import unittest

SCRIPT = pathlib.Path(__file__).resolve().parents[1] / "scripts" / "azure-commit-guard.sh"


class AzureCommitGuardTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.cwd = self.tmp.name
        def git(*args):
            return subprocess.check_output(["git", *args], cwd=self.cwd, text=True, stderr=subprocess.DEVNULL).strip()
        git("init")
        git("-c", "user.name=CI", "-c", "user.email=ci@example.invalid", "commit", "--allow-empty", "-m", "fixture")
        self.sha = git("rev-parse", "HEAD")

    def run_guard(self, expected, reported):
        return subprocess.run(["bash", str(SCRIPT)], cwd=self.cwd, text=True, capture_output=True,
                              env={**os.environ, "EXPECTED_COMMIT": expected, "BUILD_SOURCEVERSION": reported})

    def test_exact_commit_passes(self):
        result = self.run_guard(self.sha, self.sha)
        self.assertEqual(result.returncode, 0)
        self.assertIn(self.sha, result.stdout)

    def test_missing_or_invalid_expected_commit_fails(self):
        for value in ("", "REQUIRED", self.sha[:7], "X" * 40):
            with self.subTest(value=value):
                self.assertEqual(self.run_guard(value, self.sha).returncode, 2)

    def test_source_version_mismatch_fails(self):
        for value in ("", "0" * 40):
            with self.subTest(value=value):
                self.assertEqual(self.run_guard(self.sha, value).returncode, 3)

    def test_checkout_mismatch_fails(self):
        self.assertEqual(self.run_guard("0" * 40, "0" * 40).returncode, 4)


if __name__ == "__main__":
    unittest.main()
