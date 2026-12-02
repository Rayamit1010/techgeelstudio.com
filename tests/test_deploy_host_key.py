import base64
import hashlib
import unittest

from scripts.deploy_common import verify_host_key


class FakeKey:
    def asbytes(self):
        return b'test-host-public-key'


class HostKeyPinTests(unittest.TestCase):
    def setUp(self):
        self.key = FakeKey()
        self.pin = 'SHA256:' + base64.b64encode(
            hashlib.sha256(self.key.asbytes()).digest()
        ).decode('ascii').rstrip('=')

    def test_matches_pin(self):
        verify_host_key(self.key, self.pin)

    def test_accepts_rotation_allowlist(self):
        verify_host_key(self.key, 'SHA256:other, ' + self.pin)

    def test_rejects_wrong_key(self):
        with self.assertRaises(ValueError):
            verify_host_key(self.key, 'SHA256:wrong')

    def test_rejects_empty_override(self):
        with self.assertRaises(ValueError):
            verify_host_key(self.key, '')


if __name__ == '__main__':
    unittest.main()
