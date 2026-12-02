"""Offline tests for the current protected Laravel release implementation."""
from pathlib import Path
import tempfile
import unittest
from unittest.mock import Mock, call

from deploy_backend import backend_files, deploy


class BackendDeploymentRecoveryTest(unittest.TestCase):
    def release(self):
        return Mock(api='/api', backup='/backup', backend_marker='/marker', sha='a' * 40)

    def source(self, directory):
        source = Path(directory)
        (source / 'backend').mkdir()
        (source / 'backend' / 'index.php').write_text('<?php')
        (source / 'backend' / '.env.production').write_text('EXCLUDED')
        return source

    def test_missing_source_stops_before_preparing_remote_release(self):
        release = self.release()
        with tempfile.TemporaryDirectory() as directory:
            with self.assertRaisesRegex(RuntimeError, 'No backend source files'):
                deploy(release, Path(directory))
        self.assertEqual(release.mock_calls, [])

    def test_partial_upload_restores_code_and_never_marks_the_release(self):
        release = self.release()
        def upload(source, target):
            if target == '/api/index.php':
                raise RuntimeError('upload failed')
        release.upload.side_effect = upload
        with tempfile.TemporaryDirectory() as directory:
            source = self.source(directory)
            self.assertEqual([name for _, name in backend_files(source / 'backend')], ['index.php'])
            with self.assertRaisesRegex(RuntimeError, 'upload failed'):
                deploy(release, source)
        release.restore.assert_called_once()
        release.write_json.assert_not_called()
        release.health.assert_not_called()
        release.unlock_release.assert_called_once()

    def test_migration_failure_does_not_write_release_marker(self):
        release = self.release()
        def artisan(command):
            if command == 'migrate --force':
                raise RuntimeError('migration failed')
        release.artisan.side_effect = artisan
        with tempfile.TemporaryDirectory() as directory:
            with self.assertRaisesRegex(RuntimeError, 'migration failed'):
                deploy(release, self.source(directory))
        self.assertNotIn(call('config:cache'), release.artisan.call_args_list)
        release.restore.assert_called_once()
        release.write_json.assert_not_called()
        release.unlock_release.assert_called_once()

    def test_failed_restore_keeps_maintenance_and_release_locks(self):
        release = self.release()
        def artisan(command):
            if command == 'migrate --force':
                raise RuntimeError('migration failed')
        release.artisan.side_effect = artisan
        release.restore.side_effect = RuntimeError('restore failed')
        with tempfile.TemporaryDirectory() as directory:
            with self.assertRaisesRegex(RuntimeError, 'restore failed'):
                deploy(release, self.source(directory))
        self.assertNotIn(call('up'), release.artisan.call_args_list)
        self.assertNotIn(call('unlock'), release.helper.call_args_list)
        release.unlock_release.assert_not_called()
        release.write_json.assert_not_called()
