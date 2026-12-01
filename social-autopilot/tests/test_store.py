"""Use a disk-backed SFTP double: no SSH session or credential required."""
import errno
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from store import operate


class DiskSFTP:
    stat = staticmethod(os.stat)
    mkdir = staticmethod(os.mkdir)
    rmdir = staticmethod(os.rmdir)
    remove = staticmethod(os.unlink)
    posix_rename = staticmethod(os.replace)

    @staticmethod
    def open(path, mode):
        return open(path, mode + "b")


class StoreTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.remote = self.temp.name + "/history.json"
        self.sftp = DiskSFTP()

    def test_only_missing_file_is_empty_history(self):
        self.assertEqual(operate(self.sftp, "get", self.remote), "[]")
        for code in (errno.EACCES, errno.EIO):
            with patch.object(self.sftp, "open", side_effect=OSError(code, "unavailable")):
                with self.assertRaises(OSError):
                    operate(self.sftp, "get", self.remote)
        Path(self.remote).write_bytes(b"")
        self.assertEqual(operate(self.sftp, "get", self.remote), "")

    def test_atomic_replacement_and_failed_rename_preserve_history(self):
        Path(self.remote).write_bytes(b"old")
        with patch.object(self.sftp, "posix_rename", side_effect=OSError("unsupported")):
            with self.assertRaises(OSError):
                operate(self.sftp, "put", self.remote, b"new")
        self.assertEqual(Path(self.remote).read_bytes(), b"old")
        self.assertEqual(list(Path(self.temp.name).glob("*.tmp")), [])
        operate(self.sftp, "put", self.remote, b"new")
        self.assertEqual(Path(self.remote).read_bytes(), b"new")

    def test_local_and_sftp_publishers_share_an_exclusive_owned_lock(self):
        lock = self.temp.name + "/.publisher-lock"
        operate(self.sftp, "lock", lock, b"owner-1")
        with self.assertRaises(FileExistsError):
            os.mkdir(lock)
        with self.assertRaises(OSError):
            operate(self.sftp, "lock", lock, b"owner-2")
        with self.assertRaises(ValueError):
            operate(self.sftp, "unlock", lock, b"owner-2")
        self.assertTrue(Path(lock).exists())
        operate(self.sftp, "unlock", lock, b"owner-1")
        self.assertFalse(Path(lock).exists())
        os.mkdir(lock)
        with self.assertRaises(OSError):
            operate(self.sftp, "lock", lock, b"owner-2")


if __name__ == "__main__":
    unittest.main()
