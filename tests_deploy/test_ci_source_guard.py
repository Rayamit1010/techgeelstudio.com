import pathlib
import subprocess
import tempfile
import unittest

SCRIPT = pathlib.Path(__file__).resolve().parents[1] / "scripts" / "ci-verify-source.sh"


class CiSourceGuardTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = pathlib.Path(self.temp.name)
        self.git("init", "-q")
        self.git("config", "user.name", "CI Test")
        self.git("config", "user.email", "ci-test@example.invalid")
        (self.root / "sample").write_text("original\n")
        self.git("add", "sample")
        self.git("commit", "-qm", "fixture")
        self.sha = self.git("rev-parse", "HEAD").strip()

    def git(self, *args):
        return subprocess.check_output(["git", *args], cwd=self.root, text=True)

    def guard(self, *args):
        return subprocess.run(["bash", str(SCRIPT), *args], cwd=self.root,
                              capture_output=True, text=True)

    def test_exact_clean_commit(self):
        result = self.guard(self.sha)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("CI_SOURCE_VERIFIED " + self.sha, result.stdout)

    def test_missing_or_short_commit(self):
        for args in [(), ("abc",)]:
            self.assertEqual(self.guard(*args).returncode, 64)

    def test_wrong_commit(self):
        self.assertEqual(self.guard("0" * 40).returncode, 65)

    def test_dirty_tracked_source(self):
        (self.root / "sample").write_text("changed\n")
        self.assertEqual(self.guard(self.sha).returncode, 66)

    def test_untracked_source(self):
        (self.root / "unexpected").touch()
        self.assertEqual(self.guard(self.sha).returncode, 66)


if __name__ == "__main__":
    unittest.main()
