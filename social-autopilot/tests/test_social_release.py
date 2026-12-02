import importlib.util
import json
import os
from pathlib import Path
import shutil
import tarfile
import tempfile
import unittest
from unittest.mock import Mock, MagicMock

spec = importlib.util.spec_from_file_location("social_release", Path(__file__).resolve().parents[2] / "scripts/deploy_social_release.py")
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class SocialReleaseTests(unittest.TestCase):
    def test_archive_excludes_credentials_state_dependencies_and_symlinks(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary) / "app"
            root.mkdir()
            for name in ["index.js", "history.js", "demo.js", "package-lock.json", "run-on-server.sh", ".env", "history.json", "cron.log"]:
                (root / name).write_text(name)
            (root / "node_modules").mkdir()
            (root / "node_modules/secret").write_text("excluded")
            (root / "link").symlink_to(root / ".env")
            archive = Path(temporary) / "app.tar.gz"
            manifest = module.archive_source(root, archive)
            self.assertEqual(set(manifest), {"index.js", "history.js", "demo.js", "package-lock.json", "run-on-server.sh"})
            with tarfile.open(archive) as handle:
                self.assertEqual(set(handle.getnames()), set(manifest))

    def test_command_failures_do_not_echo_sensitive_output(self):
        client, sftp = Mock(), Mock()
        out, err = Mock(), Mock()
        out.read.return_value = b"access_token=secret"
        err.read.return_value = b"password=secret"
        out.channel.recv_exit_status.return_value = 1
        client.exec_command.return_value = (None, out, err)
        release = module.SocialRelease(client, sftp, "a" * 40, "test-1")
        with self.assertRaisesRegex(RuntimeError, r"health failed \(exit 1\)") as caught:
            release.run("false", "health")
        self.assertNotIn("secret", str(caught.exception))

    def test_lock_release_rejects_another_owner(self):
        sftp = MagicMock()
        sftp.open.return_value.__enter__.return_value.read.return_value = b"other-owner"
        release = module.SocialRelease(Mock(), sftp, "a" * 40, "test-1")
        release.lock = "/private/.publisher-lock"
        with self.assertRaisesRegex(RuntimeError, "ownership changed"):
            release.release()
        sftp.remove.assert_not_called()

    def fixture_release(self, temporary, failure=None):
        root = Path(temporary)
        source = root / "source"
        source.mkdir()
        for name in ["index.js", "history.js", "demo.js", "package-lock.json", "run-on-server.sh"]:
            (source / name).write_text("new")
        archive = root / "source.tar.gz"
        manifest = module.archive_source(source, archive)
        class DiskSFTP:
            open = staticmethod(open)
            mkdir = staticmethod(os.mkdir)
            remove = staticmethod(os.unlink)
            rmdir = staticmethod(os.rmdir)
            lstat = staticmethod(os.lstat)
            chmod = staticmethod(os.chmod)
            rename = staticmethod(os.rename)
            @staticmethod
            def put(source, destination, confirm=True):
                shutil.copyfile(source, destination)
        release = module.SocialRelease(Mock(), DiskSFTP(), "a" * 40, "test-1")
        release.directory = str(root / "release")
        release.stage, release.backup = release.directory + "/app", release.directory + "/previous"
        release.live = str(root / "live")
        Path(release.live).mkdir()
        Path(release.live, "index.js").write_text("old")
        storage = root / "storage"
        storage.mkdir()
        release.lock = str(storage / ".publisher-lock")
        release.inspect = lambda: {"platforms": ["facebook"], "storage": str(storage)}
        def run(command, label):
            if label == failure:
                raise RuntimeError(label + " failed")
            if label == "Private staging":
                Path(release.stage).mkdir(parents=True)
            elif label == "Source extraction":
                with tarfile.open(release.directory + "/source.tar.gz") as handle:
                    handle.extractall(release.stage, filter="data")
            elif label == "Live runtime health":
                return json.dumps({"ok": True})
            return ""
        release.run = run
        return release, archive, manifest

    def test_activation_preserves_a_private_backup_and_releases_owned_lock(self):
        with tempfile.TemporaryDirectory() as temporary:
            release, archive, manifest = self.fixture_release(temporary)
            report = release.deploy(archive, manifest)
            self.assertEqual(report["commit"], "a" * 40)
            self.assertEqual(Path(release.live, "index.js").read_text(), "new")
            self.assertEqual(Path(release.backup, "index.js").read_text(), "old")
            self.assertFalse(Path(release.lock).exists())

    def test_failed_live_health_restores_the_previous_runner(self):
        with tempfile.TemporaryDirectory() as temporary:
            release, archive, manifest = self.fixture_release(temporary, "Live runtime health")
            with self.assertRaisesRegex(RuntimeError, "Live runtime health"):
                release.deploy(archive, manifest)
            self.assertEqual(Path(release.live, "index.js").read_text(), "old")
            self.assertFalse(Path(release.lock).exists())

    def test_existing_publisher_lock_prevents_any_activation(self):
        with tempfile.TemporaryDirectory() as temporary:
            release, archive, manifest = self.fixture_release(temporary)
            Path(release.lock).mkdir()
            Path(release.lock, "owner").write_text("active-publisher")
            with self.assertRaises(FileExistsError):
                release.deploy(archive, manifest)
            self.assertEqual(Path(release.live, "index.js").read_text(), "old")
            self.assertEqual(Path(release.lock, "owner").read_text(), "active-publisher")


if __name__ == "__main__":
    unittest.main()
