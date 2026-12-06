"""Local release lab: offline mock uploads plus execution of the checksum command."""
from hashlib import sha256
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import Mock, call

from deploy_ci import BUYER_FILES, deploy, frontend_files
from scripts.deploy_common import Release


class FrontendDeltaTests(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        self.out = self.root / 'out'
        for rel in ['index.html', 'sitemap.xml', 'index.txt', '_next/static/site.js', *BUYER_FILES]:
            file = self.out / rel
            file.parent.mkdir(parents=True, exist_ok=True)
            file.write_text('fixture ' + rel)
        (self.root / '.htaccess').write_text('routing')
        self.release = Mock(root='/site', sha='a'*40, backup='/private/release')

    def deploy(self, enabled):
        deploy(self.release, self.out, self.root, skip_unchanged=enabled)

    def test_matching_files_are_skipped_but_changed_and_missing_are_uploaded_in_order(self):
        same = ['_next/static/site.js', BUYER_FILES[0]]
        self.release.frontend_checksums.return_value = {p: sha256((self.out / p).read_bytes()).hexdigest() for p in same}
        self.release.frontend_checksums.return_value['index.html'] = sha256(b'existing drift').hexdigest()
        self.deploy(True)
        paths = [c.args[1] for c in self.release.upload.call_args_list]
        self.assertEqual(['/site/' + p for _, p in frontend_files(self.out, self.root) if p not in same], paths)
        self.assertEqual('/site/.htaccess', paths[-1])
        calls = self.release.mock_calls
        self.assertLess(calls.index(call.acquire()), calls.index(call.verify_backend_marker()))
        self.assertLess(calls.index(call.verify_backend_marker()), calls.index(call.archive('frontend.tar.gz', '/site', ('./api',))))
        self.assertLess(next(i for i, c in enumerate(calls) if c[0] == 'archive'), next(i for i, c in enumerate(calls) if c[0] == 'frontend_checksums'))
        self.assertLess(max(i for i, c in enumerate(calls) if c[0] == 'health'), next(i for i, c in enumerate(calls) if c[0] == 'write_json'))
        self.assertEqual('unlock_release', calls[-1][0])

    def test_disable_or_checksum_error_falls_back_to_full_upload(self):
        for enabled in (False, True):
            with self.subTest(enabled=enabled):
                self.release.reset_mock()
                self.release.frontend_checksums.side_effect = RuntimeError('remote command timed out')
                self.deploy(enabled)
                self.assertEqual(len(frontend_files(self.out, self.root)), self.release.upload.call_count)
                self.assertEqual(int(enabled), self.release.frontend_checksums.call_count)

    def test_incomplete_rollback_retains_lock_and_never_writes_marker(self):
        self.release.frontend_checksums.return_value = {}
        self.release.health.side_effect = RuntimeError('smoke failed')
        self.release.restore.side_effect = RuntimeError('backup restore failed')
        with self.assertRaisesRegex(RuntimeError, 'restore failed'):
            self.deploy(True)
        self.release.restore.assert_called_once_with('frontend.tar.gz', '/site', ('./api',))
        self.release.write_json.assert_not_called()
        self.release.unlock_release.assert_not_called()

    def test_remote_file_inventory_is_bounded_and_does_not_read_redirected_paths(self):
        r = Release(Mock(), Mock(), 'fixture', 'a'*40, 'fixture-run')
        r.root = str(self.out)
        elsewhere = self.root / 'elsewhere'
        elsewhere.mkdir()
        (elsewhere / 'outside.txt').write_text('outside')
        (self.out / 'redirect').symlink_to(elsewhere, target_is_directory=True)
        (self.out / 'alias').symlink_to(self.out / 'index.txt')
        r.run = Mock(side_effect=lambda cmd: subprocess.check_output(cmd, shell=True, text=True))
        found = r.frontend_checksums(['index.txt', 'alias', 'redirect/outside.txt', 'missing.txt'])
        self.assertEqual({'index.txt': sha256((self.out / 'index.txt').read_bytes()).hexdigest()}, found)
        for invalid in ('../elsewhere/outside.txt', 'api/private.txt', '.well-known/tgs-release.json', 'a;echo'):
            with self.subTest(path=invalid), self.assertRaises(ValueError):
                r.frontend_checksums([invalid])
        r.run.assert_called_once()

    def test_remote_output_is_rejected_on_wrong_paths_duplicate_or_invalid_hash(self):
        r = Release(Mock(), Mock(), 'fixture', 'a'*40, 'fixture-run')
        digest = 'b'*64
        r.run = Mock()
        for item in (f'{digest}  unknown.txt', f'{digest}  index.html\n{digest}  index.html', 'oops  index.html'):
            with self.subTest(item=item):
                r.run.return_value = item
                with self.assertRaisesRegex(RuntimeError, 'Unexpected'):
                    r.frontend_checksums(['index.html'])

    def test_a_later_inventory_batch_failure_does_not_trust_a_partial_scan(self):
        for n in range(140):
            (self.out / f'fixture{n}.txt').write_text('audit')
        self.release.frontend_checksums.side_effect = [{'_next/static/site.js': sha256((self.out / '_next/static/site.js').read_bytes()).hexdigest()}, OSError('failed')]
        self.deploy(True)
        self.assertEqual(2, self.release.frontend_checksums.call_count)
        self.assertEqual(len(frontend_files(self.out, self.root)), self.release.upload.call_count)
