import unittest

from scripts import hostinger_security_quarantine as remediation


class HostingerSecurityQuarantineTest(unittest.TestCase):
    def test_incident_id_rejects_path_segments_and_unsafe_prefixes(self):
        for value in ("", ".", "..", "../escape", "/absolute", "-option"):
            with self.subTest(value=value), self.assertRaises(ValueError):
                remediation.validate_incident_id(value)

    def test_incident_id_accepts_a_bounded_identifier(self):
        self.assertEqual(
            "incident-2026-10-10",
            remediation.validate_incident_id("incident-2026-10-10"),
        )

    def test_contained_path_rejects_escape_and_root_alias(self):
        with self.assertRaises(ValueError):
            remediation.contained_path(remediation.QUARANTINE_ROOT, "..", "public_html")
        with self.assertRaises(ValueError):
            remediation.contained_path(remediation.QUARANTINE_ROOT, ".")

    def test_preflight_failure_is_detected_before_write_phase(self):
        self.assertTrue(remediation.preflight_failed([
            {"status": "matched"},
            {"status": "hash_mismatch"},
        ]))
        self.assertFalse(remediation.preflight_failed([
            {"status": "matched"},
            {"status": "absent"},
        ]))


if __name__ == "__main__":
    unittest.main()
