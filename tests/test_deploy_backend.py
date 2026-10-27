"""Offline deployment contract tests; no credentials or network are used."""
import importlib.util
import io
import os
from pathlib import Path
import sys
import tempfile
import types
import unittest
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("deploy_backend", ROOT / "deploy_backend.py")
deploy = importlib.util.module_from_spec(spec)
spec.loader.exec_module(deploy)


class DeploymentTests(unittest.TestCase):
    def fake_paramiko(self):
        return types.SimpleNamespace(
            SSHException=type("SSHException", (Exception,), {}),
            Ed25519Key=mock.Mock(), RSAKey=mock.Mock(), ECDSAKey=mock.Mock(),
            SSHClient=mock.Mock(), AutoAddPolicy=mock.Mock(), RejectPolicy=mock.Mock(),
        )

    def test_import_does_not_connect(self):
        with mock.patch.dict(sys.modules, {"paramiko": None}):
            spec.loader.exec_module(deploy)

    def test_inline_key_used_without_file(self):
        p = self.fake_paramiko()
        with mock.patch.dict(os.environ, {"SFTP_KEY": "TEST-KEY"}, clear=True):
            key = deploy._load_key(p)
        self.assertIs(key, p.Ed25519Key.from_private_key.return_value)
        reader = p.Ed25519Key.from_private_key.call_args.args[0]
        self.assertEqual(reader.getvalue(), "TEST-KEY")
        p.Ed25519Key.from_private_key_file.assert_not_called()

    def test_key_format_fallback(self):
        p = self.fake_paramiko()
        p.Ed25519Key.from_private_key.side_effect = p.SSHException("format")
        with mock.patch.dict(os.environ, {"SFTP_KEY": "TEST-RSA"}, clear=True):
            self.assertIs(deploy._load_key(p), p.RSAKey.from_private_key.return_value)

    def test_invalid_key_never_uses_password(self):
        p = self.fake_paramiko()
        for cls in (p.Ed25519Key, p.RSAKey, p.ECDSAKey):
            cls.from_private_key.side_effect = p.SSHException("invalid")
        with mock.patch.dict(os.environ, {"SFTP_KEY": "INVALID", "SFTP_PASSWORD": "not-used"}, clear=True), mock.patch.dict(sys.modules, {"paramiko": p}):
            with self.assertRaisesRegex(RuntimeError, "invalid or encrypted"):
                deploy._connect()
        p.SSHClient.assert_not_called()

    def test_key_path_still_supported(self):
        p = self.fake_paramiko()
        with mock.patch.dict(os.environ, {"SFTP_KEY_PATH": "/fake/key"}, clear=True), mock.patch.object(os.path, "isfile", return_value=True):
            deploy._load_key(p)
        p.Ed25519Key.from_private_key_file.assert_called_once_with("/fake/key")

    def test_missing_key_allows_password(self):
        p = self.fake_paramiko()
        with mock.patch.dict(os.environ, {}, clear=True), mock.patch.object(os.path, "isfile", return_value=False):
            self.assertIsNone(deploy._load_key(p))

    def test_empty_secret_defaults_and_password(self):
        p = self.fake_paramiko()
        with mock.patch.dict(sys.modules, {"paramiko": p}), mock.patch.dict(os.environ, {"SFTP_HOST": "", "SFTP_PORT": "", "SFTP_USER": ""}, clear=True), mock.patch.object(deploy, "_load_key", return_value=None), mock.patch.object(deploy, "_password", return_value="test"):
            client, target = deploy._connect()
        kwargs = client.connect.call_args.kwargs
        self.assertEqual(kwargs["port"], 65002)
        self.assertFalse(kwargs["look_for_keys"])
        self.assertFalse(kwargs["allow_agent"])
        self.assertTrue(target.endswith("/public_html/api"))

    def test_key_auth_never_passes_password(self):
        p = self.fake_paramiko()
        with mock.patch.dict(sys.modules, {"paramiko": p}), mock.patch.dict(os.environ, {}, clear=True), mock.patch.object(deploy, "_load_key", return_value=object()), mock.patch.object(deploy, "_password") as password:
            client, _ = deploy._connect()
        password.assert_not_called()
        self.assertIsNone(client.connect.call_args.kwargs["password"])

    def test_failed_connect_closes_client(self):
        p = self.fake_paramiko()
        p.SSHClient.return_value.connect.side_effect = OSError("network")
        with mock.patch.dict(sys.modules, {"paramiko": p}), mock.patch.dict(os.environ, {}, clear=True), mock.patch.object(deploy, "_load_key", return_value=object()):
            with self.assertRaises(OSError):
                deploy._connect()
        p.SSHClient.return_value.close.assert_called_once()

    def test_known_hosts_enables_strict_policy(self):
        p = self.fake_paramiko()
        with mock.patch.dict(sys.modules, {"paramiko": p}), mock.patch.dict(os.environ, {"SFTP_KNOWN_HOSTS_PATH": "/fake/known_hosts"}, clear=True), mock.patch.object(deploy, "_load_key", return_value=object()):
            client, _ = deploy._connect()
        client.load_host_keys.assert_called_once_with("/fake/known_hosts")
        client.set_missing_host_key_policy.assert_called_once_with(p.RejectPolicy.return_value)

    def test_invalid_target_rejected(self):
        p = self.fake_paramiko()
        for env in ({"SFTP_PORT": "0"}, {"SFTP_PORT": "65536"}, {"SFTP_USER": "../other"}):
            with self.subTest(env=env), mock.patch.dict(sys.modules, {"paramiko": p}), mock.patch.dict(os.environ, env, clear=True):
                with self.assertRaises(ValueError):
                    deploy._connect()

    def test_environment_files_excluded(self):
        for name in (".env", ".env.production", ".env.backup", "database.sqlite", "junit.xml"):
            self.assertTrue(deploy._is_skipped(name), name)
        self.assertFalse(deploy._is_skipped("artisan"))

    def test_upload_excludes_runtime_and_secret_files(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            for name in ("artisan", ".env", ".env.production", "vendor/test", "storage/log", "bootstrap/cache/config.php", "app/Safe.php"):
                target = root / name
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text("fixture")
            sftp = mock.Mock()
            self.assertEqual(deploy.upload_backend(sftp, folder, "/target"), 2)
            uploaded = {call.args[1] for call in sftp.put.call_args_list}
            self.assertEqual(uploaded, {"/target/artisan", "/target/app/Safe.php"})

    def test_upload_failure_is_fatal(self):
        with tempfile.TemporaryDirectory() as folder:
            (Path(folder) / "artisan").write_text("fixture")
            sftp = mock.Mock()
            sftp.put.side_effect = OSError("upload failed")
            with self.assertRaises(OSError):
                deploy.upload_backend(sftp, folder, "/target")

    def test_missing_source_is_fatal(self):
        with tempfile.TemporaryDirectory() as folder:
            with self.assertRaises(RuntimeError):
                deploy.upload_backend(mock.Mock(), folder, "/target")

    def test_symlink_file_is_rejected(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / "artisan").write_text("fixture")
            (root / "linked").symlink_to(root / "artisan")
            with self.assertRaisesRegex(RuntimeError, "symlink"):
                deploy.upload_backend(mock.Mock(), folder, "/target")

    def test_directory_permission_error_not_swallowed(self):
        sftp = mock.Mock()
        sftp.stat.side_effect = PermissionError("denied")
        with self.assertRaises(PermissionError):
            deploy.sftp_mkdir_p(sftp, "/target")

    def test_directory_creation_error_not_swallowed(self):
        sftp = mock.Mock()
        sftp.stat.side_effect = FileNotFoundError()
        sftp.mkdir.side_effect = PermissionError("denied")
        with self.assertRaises(PermissionError):
            deploy.sftp_mkdir_p(sftp, "/target")

    def test_run_uses_exit_status_not_output_marker(self):
        client = mock.Mock()
        stdin, stdout, stderr = mock.Mock(), mock.Mock(), mock.Mock()
        stdout.read.return_value = b"misleading EXIT=0"
        stdout.channel.recv_exit_status.return_value = 7
        client.exec_command.return_value = stdin, stdout, stderr
        self.assertEqual(deploy.run(client, "false"), (7, "misleading EXIT=0"))
        client.exec_command.assert_called_once_with("false 2>&1", timeout=120)
        stdin.close.assert_called_once()

    def test_cache_clear_precedes_migration(self):
        with mock.patch.object(deploy, "run", return_value=(0, "")) as run:
            deploy.refresh_backend(mock.Mock(), "/target")
        commands = [c.args[1] for c in run.call_args_list]
        self.assertIn("config:clear", commands[0])
        self.assertIn("migrate --force", commands[1])

    def test_migration_failure_stops_cache_steps(self):
        with mock.patch.object(deploy, "run", side_effect=[(0, ""), (1, "sensitive SQL")]) as run:
            with self.assertRaisesRegex(RuntimeError, "migrate --force failed") as error:
                deploy.refresh_backend(mock.Mock(), "/target")
        self.assertNotIn("sensitive SQL", str(error.exception))
        self.assertEqual(run.call_count, 2)

    def test_health_rejects_failure_html_and_error_json(self):
        for result in ((22, ""), (0, "<html>error</html>"), (0, '{"status":"error"}'), (0, "[]")):
            with self.subTest(result=result), mock.patch.object(deploy, "run", return_value=result):
                with self.assertRaises(RuntimeError):
                    deploy.verify_health(mock.Mock())

    def test_health_accepts_actual_contract(self):
        with mock.patch.object(deploy, "run", return_value=(0, '{"status":"ok","db":"connected"}')) as run:
            deploy.verify_health(mock.Mock())
        command = run.call_args.args[1]
        self.assertIn("--fail", command)
        self.assertNotIn("-k", command)

    def test_main_fails_before_network_when_source_missing(self):
        with mock.patch.object(os.path, "isfile", return_value=False), mock.patch.object(deploy, "_connect") as connect:
            self.assertEqual(deploy.main(), 1)
        connect.assert_not_called()

    def test_main_failure_cleanup_and_no_false_success(self):
        for stage in ("upload_backend", "refresh_backend", "verify_health"):
            with self.subTest(stage=stage):
                client, sftp = mock.Mock(), mock.Mock()
                client.open_sftp.return_value = sftp
                with mock.patch.object(os.path, "isfile", return_value=True), mock.patch.object(deploy, "_connect", return_value=(client, "/target")), mock.patch.object(deploy, "upload_backend", return_value=1) as upload, mock.patch.object(deploy, "refresh_backend") as refresh, mock.patch.object(deploy, "verify_health") as health, mock.patch("sys.stdout", new_callable=io.StringIO) as output:
                    {"upload_backend": upload, "refresh_backend": refresh, "verify_health": health}[stage].side_effect = RuntimeError("test failure")
                    self.assertEqual(deploy.main(), 1)
                    self.assertNotIn("deployment completed", output.getvalue())
                    if stage == "upload_backend":
                        refresh.assert_not_called()
                    if stage != "verify_health":
                        health.assert_not_called()
                sftp.close.assert_called_once()
                client.close.assert_called_once()

    def test_main_success(self):
        client, sftp = mock.Mock(), mock.Mock()
        client.open_sftp.return_value = sftp
        with mock.patch.object(os.path, "isfile", return_value=True), mock.patch.object(deploy, "_connect", return_value=(client, "/target")), mock.patch.object(deploy, "upload_backend", return_value=1), mock.patch.object(deploy, "refresh_backend"), mock.patch.object(deploy, "verify_health"):
            self.assertEqual(deploy.main(), 0)
        sftp.close.assert_called_once()
        client.close.assert_called_once()


if __name__ == "__main__":
    unittest.main()
