import io
import json
import stat
import unittest
from unittest.mock import Mock, patch

import paramiko
from scripts import hostinger_connection_check as probe

SHA = 'a' * 40


class PreflightTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.key = paramiko.RSAKey.generate(1024)  # Disposable unit-test key, never authorized.
        stream = io.StringIO()
        cls.key.write_private_key(stream)
        cls.private = stream.getvalue()

    def fixture(self, marker):
        sftp = Mock()
        sftp.lstat.return_value.st_mode = stat.S_IFREG
        sftp.open.return_value.__enter__ = Mock(return_value=io.BytesIO(json.dumps(marker).encode()))
        sftp.open.return_value.__exit__ = Mock(return_value=False)
        return sftp

    def test_real_key_parses_with_crlf(self):
        self.assertEqual(self.key.asbytes(), probe.parse_key(self.private.replace('\n', '\r\n')).asbytes())

    def test_invalid_or_public_key_rejected(self):
        for value in ('not-a-key', self.key.get_name() + ' ' + self.key.get_base64(), '********'):
            with self.assertRaises(ValueError):
                probe.parse_key(value)

    def test_encrypted_key_requires_correct_passphrase(self):
        stream = io.StringIO()
        self.key.write_private_key(stream, password='test-only')
        with self.assertRaisesRegex(ValueError, 'private_key_passphrase_required'):
            probe.parse_key(stream.getvalue())
        self.assertEqual(self.key.asbytes(), probe.parse_key(stream.getvalue(), 'test-only').asbytes())

    def test_literal_newline_paste_is_normalized(self):
        self.assertEqual(self.key.asbytes(), probe.parse_key(self.private.replace('\n', '\\n')).asbytes())

    def test_public_key_has_actionable_non_secret_error(self):
        with self.assertRaisesRegex(ValueError, 'public_key_supplied_instead_of_private_key'):
            probe.parse_key('ssh-ed25519 AAAA test')

    def test_real_openssh_ed25519_key_parses(self):
        from cryptography.hazmat.primitives import serialization
        from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
        key = Ed25519PrivateKey.generate()
        value = key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.OpenSSH,
                                  serialization.NoEncryption()).decode()
        self.assertEqual('ssh-ed25519', probe.parse_key(value).get_name())

    def test_wrong_destination_refused_before_network(self):
        with patch('paramiko.SSHClient') as client:
            with self.assertRaisesRegex(ValueError, 'unexpected_ssh_target'):
                probe.check({'SFTP_HOST': 'untrusted.invalid'})
            client.assert_not_called()

    def test_host_pin_rejects_unknown_server_before_authentication(self):
        client = Mock()
        env = {'SFTP_HOST': probe.HOST, 'SFTP_PORT': str(probe.PORT), 'SFTP_USER': probe.USER,
               'REVIEWED_COMMIT': SHA, 'SFTP_KEY': self.private}
        def connect(*args, **kwargs):
            policy = client.set_missing_host_key_policy.call_args.args[0]
            policy.missing_host_key(client, probe.HOST, self.key)
        client.connect.side_effect = connect
        with patch('paramiko.SSHClient', return_value=client):
            with self.assertRaisesRegex(paramiko.SSHException, 'host_identity_mismatch'):
                probe.check(env)
        client.open_sftp.assert_not_called()
        client.close.assert_called_once()

    def test_matching_backend_marker_passes_read_only_check(self):
        sftp = self.fixture({'commit': SHA, 'schema_verified': True})
        result = probe.inspect(sftp, SHA)
        self.assertTrue(result['frontend_publish_preconditions_met'])
        self.assertEqual({'lstat', 'open', 'open().__enter__', 'open().__exit__'},
                         {c[0] for c in sftp.mock_calls})

    def test_stale_or_unverified_marker_keeps_publishing_blocked(self):
        for marker in ({'commit': 'b' * 40, 'schema_verified': True},
                       {'commit': SHA, 'schema_verified': 'true'}, {}):
            result = probe.inspect(self.fixture(marker), SHA)
            self.assertTrue(result['ssh_authenticated'])
            self.assertFalse(result['frontend_publish_preconditions_met'])

    def test_missing_backend_files_block_publishing(self):
        sftp = self.fixture({'commit': SHA, 'schema_verified': True})
        sftp.lstat.side_effect = FileNotFoundError()
        self.assertFalse(probe.inspect(sftp, SHA)['frontend_publish_preconditions_met'])

    def test_remote_marker_cannot_inject_secret_text_into_report(self):
        result = probe.inspect(self.fixture({'commit': 'private-text', 'schema_verified': True}), SHA)
        self.assertNotIn('private-text', json.dumps(result))

    def test_errors_are_redacted(self):
        with patch.object(probe, 'check', side_effect=RuntimeError('private-text')):
            with patch('sys.stdout', new_callable=io.StringIO) as output:
                self.assertEqual(1, probe.main())
                self.assertNotIn('private-text', output.getvalue())


if __name__ == '__main__':
    unittest.main()
