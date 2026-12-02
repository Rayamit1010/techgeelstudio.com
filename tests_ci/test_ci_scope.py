import importlib.util
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location("ci_scope", Path(__file__).parents[1] / "scripts/ci_scope.py")
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class ScopeTests(unittest.TestCase):
    def test_app_changes_keep_api_and_frontend_together(self):
        self.assertEqual(module.select(["backend/routes/api.php"]), {"app": True, "social": False, "marketing": True})
        self.assertEqual(module.select(["frontend/app/page.tsx"]), {"app": True, "social": False, "marketing": False})

    def test_social_only_changes(self):
        self.assertEqual(module.select(["social-autopilot/index.js"]), {"app": False, "social": True, "marketing": True})

    def test_marketing_preview_only_runs_its_own_suite(self):
        self.assertEqual(module.select(["integrations/marketing-preview/extension_preview.py"]),
                         {"app": False, "social": False, "marketing": True})

    def test_mixed_shared_unknown_and_empty_changes(self):
        for paths in (["frontend/a", "social-autopilot/b"], ["scripts/ci-portable.sh"],
                      [".github/workflows/ci.yml"], ["docs/readme.md"], ["new-module/a"], []):
            self.assertEqual(module.select(paths), {"app": True, "social": True, "marketing": True})

    def test_invalid_or_unavailable_base_runs_all(self):
        self.assertEqual(module.scope("--output=bad"), module.select([]))
        with patch.object(module.subprocess, "run", side_effect=subprocess.CalledProcessError(1, "git")):
            self.assertEqual(module.scope("a" * 40), module.select([]))

    def test_real_git_rename_across_components_and_deleted_files(self):
        with tempfile.TemporaryDirectory() as directory:
            def git(*args):
                return subprocess.check_output(["git", "-C", directory, *args]).decode().strip()
            git("init", "-q")
            git("config", "user.email", "test@example.invalid")
            git("config", "user.name", "CI test")
            root = Path(directory)
            (root / "frontend").mkdir()
            (root / "frontend/old.txt").write_text("old")
            git("add", ".")
            git("commit", "-qm", "base")
            base = git("rev-parse", "HEAD")
            (root / "social-autopilot").mkdir()
            git("mv", "frontend/old.txt", "social-autopilot/new.txt")
            git("commit", "-qm", "rename")
            original = subprocess.run
            with patch.object(module.subprocess, "run", wraps=original) as run:
                # Supply the disposable repository explicitly, preserving production args.
                run.side_effect = lambda args, **kwargs: original(args, cwd=directory, **kwargs)
                self.assertEqual(module.scope(base), {"app": True, "social": True, "marketing": True})


if __name__ == "__main__":
    unittest.main()
