import io
import errno
import json
import re
from pathlib import Path
import tempfile
import unittest
from unittest.mock import Mock, patch

from deploy_backend import backend_files, deploy as deploy_backend
from deploy_ci import BUYER_FILES, BUYER_PATHS, frontend_files, deploy as deploy_frontend
from scripts.deploy_common import Release


SHA = 'a' * 40


class ReleaseTests(unittest.TestCase):
    def fixture(self, directory):
        root = Path(directory)
        for name in ['scripts/release_guard.php', 'backend/app/Example.php', '.htaccess',
                     'frontend/out/index.html', 'frontend/out/_next/static/app.js', 'frontend/out/index.txt',
                     'frontend/out/sitemap.xml', *('frontend/out/' + path for path in BUYER_FILES)]:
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

    def test_deployed_apache_rules_retire_only_illustrative_portfolio_details(self):
        checkout = Path(__file__).resolve().parents[1]
        expected_slugs = (
            'ai-automation-lead-nurturing', 'content-marketing-b2b-saas-pipeline',
            'ecommerce-seo-340-percent-traffic', 'local-seo-restaurant-chain',
            'ppc-roas-8x-real-estate', 'shopify-d2c-beauty-brand',
            'social-media-growth-edtech', 'web-design-conversion-rate-saas',
        )
        retirement = re.compile(r'^  RewriteRule (\^portfolio/\S+) - \[G,L\]$', re.MULTILINE)

        with tempfile.TemporaryDirectory() as directory:
            root, _ = self.fixture(directory)
            output = root / 'frontend/out'
            (root / '.htaccess').write_text((checkout / '.htaccess').read_text())
            exported_rules = (checkout / 'frontend/public/.htaccess').read_text()
            (output / '.htaccess').write_text(exported_rules)
            retired_rules = [(path, relative) for path, relative in frontend_files(output, root)
                             if relative == '.htaccess']
            self.assertEqual([(root / '.htaccess', '.htaccess')], retired_rules)
            rules = retired_rules[0][0].read_text()

        active_rule = retirement.search(rules)
        self.assertIsNotNone(active_rule, 'The routing file actually deployed must retire these URLs')
        export_rule = retirement.search(exported_rules)
        self.assertIsNotNone(export_rule)
        self.assertEqual(export_rule.group(1), active_rule.group(1))
        for following in ('# ── Canonical trailing slash', '# Serve existing files directly',
                          '# ── Removed/renamed portfolio detail slugs'):
            self.assertLess(active_rule.start(), rules.index(following))

        pattern = re.compile(active_rule.group(1))
        for slug in expected_slugs:
            for suffix in ('', '/', '/index.html', '.html'):
                with self.subTest(slug=slug, suffix=suffix):
                    self.assertIsNotNone(pattern.fullmatch(f'portfolio/{slug}{suffix}'))
            self.assertIsNone(pattern.fullmatch(f'portfolio/{slug}-new/'))
        for path in ('portfolio/', 'portfolio/5-star-property-management-el-paso/',
                     'portfolio/opulent-echoes/', 'portfolio/real-client/index.html',
                     'blog/local-seo-restaurant-chain/'):
            self.assertIsNone(pattern.fullmatch(path), path)

    def test_missing_buyer_page_stops_before_upload(self):
        with tempfile.TemporaryDirectory() as directory:
            root, release = self.fixture(directory)
            (root / 'frontend/out/us/index.html').unlink()
            with self.assertRaisesRegex(RuntimeError, 'us/index.html'):
                deploy_frontend(release, root / 'frontend/out', root)
            release.acquire.assert_not_called()
            release.upload.assert_not_called()

    def test_buyer_routes_upload_before_indexes_and_are_checked_before_release_marker(self):
        with tempfile.TemporaryDirectory() as directory:
            root, release = self.fixture(directory)
            paths = [relative for _, relative in frontend_files(root / 'frontend/out', root)]
            for relative in BUYER_FILES:
                self.assertLess(paths.index(relative), paths.index('index.html'))
                self.assertLess(paths.index(relative), paths.index('sitemap.xml'))
            deploy_frontend(release, root / 'frontend/out', root)
            calls = release.mock_calls
            marker = next(i for i, call in enumerate(calls) if call[0] == 'write_json')
            for path in BUYER_PATHS:
                self.assertLess(calls.index(unittest.mock.call.health(path)), marker)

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

    def test_lock_disappearing_between_mkdir_and_stat_retries_safely(self):
        sftp = Mock()
        sftp.mkdir.side_effect = [OSError('Failure'), None]
        sftp.stat.side_effect = FileNotFoundError(errno.ENOENT, 'gone')
        owner = Mock()
        sftp.open.return_value.__enter__ = Mock(return_value=owner)
        sftp.open.return_value.__exit__ = Mock(return_value=False)
        release = Release(Mock(), sftp, 'testuser', SHA, 'test-1')
        with patch('scripts.deploy_common.time.sleep') as sleep:
            release.acquire()
        self.assertEqual(sftp.mkdir.call_count, 2)
        sleep.assert_called_once_with(1)
        owner.write.assert_called_once_with(release.backup)
        sftp.remove.assert_not_called()
        sftp.rmdir.assert_not_called()

    def test_lock_generic_failure_without_directory_is_bounded(self):
        sftp = Mock()
        sftp.mkdir.side_effect = OSError('Failure')
        sftp.stat.side_effect = FileNotFoundError(errno.ENOENT, 'gone')
        release = Release(Mock(), sftp, 'testuser', SHA, 'test-1')
        with patch('scripts.deploy_common.time.sleep'):
            with self.assertRaisesRegex(RuntimeError, 'bounded retry'):
                release.acquire()
        self.assertEqual(sftp.mkdir.call_count, 4)
        sftp.open.assert_not_called()

    def test_explicit_permission_error_is_not_retried(self):
        sftp = Mock()
        sftp.mkdir.side_effect = PermissionError(errno.EACCES, 'denied')
        release = Release(Mock(), sftp, 'testuser', SHA, 'test-1')
        with self.assertRaisesRegex(RuntimeError, 'mkdir failed'):
            release.acquire()
        sftp.mkdir.assert_called_once()
        sftp.open.assert_not_called()

    def test_old_or_recovery_lock_is_never_removed_automatically(self):
        sftp = Mock()
        sftp.mkdir.side_effect = FileExistsError(errno.EEXIST, 'exists')
        sftp.stat.return_value.st_mtime = 1
        release = Release(Mock(), sftp, 'testuser', SHA, 'test-1')
        with patch('scripts.deploy_common.time.monotonic', side_effect=[0, 1, 601]), patch('scripts.deploy_common.time.sleep'):
            with self.assertRaisesRegex(RuntimeError, 'active'):
                release.acquire()
        sftp.remove.assert_not_called()
        sftp.rmdir.assert_not_called()
        sftp.open.assert_not_called()

    def test_owner_write_failure_retains_lock_and_never_retries_mkdir(self):
        sftp = Mock()
        sftp.open.side_effect = OSError('Failure')
        release = Release(Mock(), sftp, 'testuser', SHA, 'test-1')
        with self.assertRaisesRegex(RuntimeError, 'owner write failed'):
            release.acquire()
        sftp.mkdir.assert_called_once()
        sftp.remove.assert_not_called()
        sftp.rmdir.assert_not_called()

    def test_lock_stat_permission_failure_stops(self):
        sftp = Mock()
        sftp.mkdir.side_effect = OSError('Failure')
        sftp.stat.side_effect = PermissionError(errno.EACCES, 'denied')
        release = Release(Mock(), sftp, 'testuser', SHA, 'test-1')
        with self.assertRaisesRegex(RuntimeError, 'state could not be verified'):
            release.acquire()
        sftp.mkdir.assert_called_once()
        sftp.open.assert_not_called()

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
