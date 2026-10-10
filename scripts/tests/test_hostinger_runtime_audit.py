import unittest

from scripts.hostinger_runtime_audit import classify_cron_line


class HostingerRuntimeAuditTest(unittest.TestCase):
    def test_ignores_comments_and_blank_lines(self):
        self.assertIsNone(classify_cron_line(""))
        self.assertIsNone(classify_cron_line("  # disabled"))

    def test_classifies_web_runner_without_retaining_command_or_secret(self):
        result = classify_cron_line(
            "* * * * * curl 'https://example.test/api/cron-runner.php?token=secret-value'"
        )
        self.assertEqual("web_cron_runner", result["kind"])
        self.assertTrue(result["contains_url_or_header_secret"])
        self.assertNotIn("command", result)
        self.assertNotIn("secret-value", repr(result))

    def test_classifies_direct_scheduler_and_php_runtime(self):
        result = classify_cron_line(
            "* * * * * cd /app && /opt/alt/php84/usr/bin/php artisan schedule:run"
        )
        self.assertEqual("artisan_schedule_run", result["kind"])
        self.assertFalse(result["contains_url_or_header_secret"])
        self.assertEqual("php84", result["php_runtime"])


if __name__ == "__main__":
    unittest.main()
