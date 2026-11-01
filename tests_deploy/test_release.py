import io
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import Mock

from deploy_backend import backend_files, deploy as deploy_backend
from deploy_ci import frontend_files, deploy as deploy_frontend
from scripts.deploy_common import Release


SHA = 'a' * 40


class ReleaseTests(unittest.TestCase):
    def fixture(self, directory):
        root = Path(directory)
        for name in ['scripts/release_guard.php', 'backend/app/Example.php', '.htaccess',
                     'frontend/out/index.html', 'frontend/out/_next/static/app.js', 'frontend/out/index.txt']:
            path = root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text('fixture')
        release = Mock()
        release.sha = SHA
        release.root = '/site'
        release.api = '/site/api'
        release.backup = '/private/release'
        release.backend_marker = '/private/backend.json'
        return root, release

    def test_failed_database_backup_stops_before_application_upload_and_resumes_old_site(self):
        with tempfile.TemporaryDirectory() as directory:
            root, release = self.fixture(directory)
            release.helper.side_effect = lambda mode: (_ for _ in ()).throw(RuntimeError('backup failed')) if mode == 'backup' else None
            with self.assertRaisesRegex(RuntimeError, 'backup failed'):
                deploy_backend(release, root)
            self.assertEqual(1, release.upload.call_count)  # private helper only
            release.artisan.assert_any_call('up')
            release.helper.assert_any_call('unlock')
            release.write_json.assert_not_called()

    def test_failed_migration_restores_code_without_restoring_database(self):
        with tempfile.TemporaryDirectory() as directory:
            root, release = self.fixture(directory)
            release.artisan.side_effect = lambda command: (_ for _ in ()).throw(RuntimeError('migration failed')) if command == 'migrate --force' else None
            with self.assertRaisesRegex(RuntimeError, 'migration failed'):
                deploy_backend(release, root)
            release.restore.assert_called_once()
            self.assertEqual('backend-code.tar.gz', release.restore.call_args.args[0])
            release.write_json.assert_not_called()
            release.helper.assert_any_call('unlock')
            release.artisan.assert_any_call('up')

    def test_upload_failure_is_fatal_and_restores_old_code(self):
        with tempfile.TemporaryDirectory() as directory:
            root, release = self.fixture(directory)
            release.upload.side_effect = [None, RuntimeError('upload failed')]
            with self.assertRaisesRegex(RuntimeError, 'upload failed'):
                deploy_backend(release, root)
            release.restore.assert_called_once()
            release.write_json.assert_not_called()

    def test_failed_recovery_keeps_maintenance_and_agent_locks(self):
        with tempfile.TemporaryDirectory() as directory:
            root, release = self.fixture(directory)
            release.upload.side_effect = [None, RuntimeError('upload failed')]
            release.restore.side_effect = RuntimeError('restore failed')
            with self.assertRaisesRegex(RuntimeError, 'restore failed'):
                deploy_backend(release, root)
            self.assertNotIn(unittest.mock.call('up'), release.artisan.call_args_list)
            self.assertNotIn(unittest.mock.call('unlock'), release.helper.call_args_list)

    def test_success_marker_follows_schema_and_health_verification(self):
        with tempfile.TemporaryDirectory() as directory:
            root, release = self.fixture(directory)
            deploy_backend(release, root)
            calls = release.mock_calls
            schema = calls.index(unittest.mock.call.helper('schema'))
            health = calls.index(unittest.mock.call.health())
            marker = next(i for i, call in enumerate(calls) if call[0] == 'write_json')
            self.assertLess(schema, health)
            self.assertLess(health, marker)

    def test_backend_never_uploads_environment_storage_vendor_or_generated_caches(self):
        with tempfile.TemporaryDirectory() as directory:
            root, _ = self.fixture(directory)
            for name in ['.env', '.env.production', 'storage/session', 'vendor/autoload.php',
                         'bootstrap/cache/config.php', 'database.sqlite']:
                path = root / 'backend' / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text('private')
            self.assertEqual(['app/Example.php'], [relative for _, relative in backend_files(root / 'backend')])

    def test_frontend_requires_matching_backend_before_backups_or_uploads(self):
        with tempfile.TemporaryDirectory() as directory:
            root, release = self.fixture(directory)
            release.verify_backend_marker.side_effect = RuntimeError('backend not ready')
            with self.assertRaisesRegex(RuntimeError, 'backend not ready'):
                deploy_frontend(release, root / 'frontend/out', root)
            release.archive.assert_not_called()
            release.upload.assert_not_called()

    def test_frontend_uploads_assets_and_rsc_then_repository_routing(self):
        with tempfile.TemporaryDirectory() as directory:
            root, _ = self.fixture(directory)
            files = frontend_files(root / 'frontend/out', root)
            paths = [relative for _, relative in files]
            self.assertEqual('_next/static/app.js', paths[0])
            self.assertIn('index.txt', paths)
            self.assertEqual('.htaccess', paths[-1])
            self.assertEqual(root / '.htaccess', files[-1][0])

    def test_frontend_failure_restores_only_frontend(self):
        with tempfile.TemporaryDirectory() as directory:
            root, release = self.fixture(directory)
            release.health.side_effect = RuntimeError('site check failed')
            with self.assertRaisesRegex(RuntimeError, 'site check failed'):
                deploy_frontend(release, root / 'frontend/out', root)
            release.restore.assert_called_once_with('frontend.tar.gz', '/site', ('./api',))
            release.write_json.assert_not_called()

    def test_public_export_rejects_env_files_and_php_source(self):
        for private_name in ['.env.production', 'debug.php']:
            with self.subTest(private_name=private_name), tempfile.TemporaryDirectory() as directory:
                root, _ = self.fixture(directory)
                (root / 'frontend/out' / private_name).write_text('private')
                with self.assertRaises(RuntimeError):
                    frontend_files(root / 'frontend/out', root)

    def test_remote_nonzero_exit_is_never_reported_as_success(self):
        client, sftp = Mock(), Mock()
        stdout = Mock()
        stdout.read.return_value = b'failed migration'
        stdout.channel.recv_exit_status.return_value = 1
        stderr = Mock()
        stderr.read.return_value = b''
        client.exec_command.return_value = (None, stdout, stderr)
        release = Release(client, sftp, 'testuser', SHA, 'test-1')
        with self.assertRaisesRegex(RuntimeError, 'exited 1'):
            release.run('test command')

    def test_backend_marker_must_match_revision_and_schema(self):
        for marker in [{'commit': 'b' * 40, 'schema_verified': True}, {'commit': SHA, 'schema_verified': False}]:
            with self.subTest(marker=marker):
                sftp = Mock()
                sftp.open.return_value.__enter__ = Mock(return_value=io.StringIO(json.dumps(marker)))
                sftp.open.return_value.__exit__ = Mock(return_value=False)
                release = Release(Mock(), sftp, 'testuser', SHA, 'test-1')
                with self.assertRaises(RuntimeError):
                    release.verify_backend_marker()

    def test_upload_is_staged_outside_the_webroot_before_atomic_replacement(self):
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / 'controller.php'
            source.write_text('<?php echo "example";')
            sftp = Mock()
            sftp.stat.return_value.st_size = source.stat().st_size
            release = Release(Mock(), sftp, 'testuser', SHA, 'test-1')
            destination = release.api + '/app/Controller.php'
            release.upload(source, destination)
            temporary = sftp.put.call_args.args[1]
            self.assertTrue(temporary.startswith(release.backup + '/staging/'))
            self.assertFalse(temporary.startswith(release.root + '/'))
            sftp.posix_rename.assert_called_once_with(temporary, destination)

    def test_incomplete_upload_never_replaces_the_live_file(self):
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / 'page.html'
            source.write_text('complete content')
            sftp = Mock()
            sftp.stat.return_value.st_size = 1
            release = Release(Mock(), sftp, 'testuser', SHA, 'test-1')
            with self.assertRaisesRegex(RuntimeError, 'Incomplete upload'):
                release.upload(source, release.root + '/index.html')
            sftp.posix_rename.assert_not_called()

    def test_release_lock_cannot_be_cleared_by_a_different_run(self):
        sftp = Mock()
        sftp.open.return_value.__enter__ = Mock(return_value=io.StringIO('/private/other-run'))
        sftp.open.return_value.__exit__ = Mock(return_value=False)
        release = Release(Mock(), sftp, 'testuser', SHA, 'test-1')
        with self.assertRaisesRegex(RuntimeError, 'ownership changed'):
            release.unlock_release()
        sftp.remove.assert_not_called()
        sftp.rmdir.assert_not_called()

    def test_current_backend_is_checked_after_the_cross_workflow_lock(self):
        with tempfile.TemporaryDirectory() as directory:
            root, release = self.fixture(directory)
            deploy_frontend(release, root / 'frontend/out', root)
            self.assertLess(release.mock_calls.index(unittest.mock.call.acquire()),
                            release.mock_calls.index(unittest.mock.call.verify_backend_marker()))


if __name__ == '__main__':
    unittest.main()
