#!/usr/bin/env python3
"""Read-only, secret-safe audit of the Hostinger cron/runtime configuration."""

from __future__ import annotations

import hashlib
import json
import os
import posixpath
import re
import stat
from datetime import datetime, timezone
from pathlib import Path

try:
    from .hostinger_security_quarantine import ACCOUNT_ROOT, connect, remote_sha256
except ImportError:  # Direct script execution from the repository root.
    from hostinger_security_quarantine import ACCOUNT_ROOT, connect, remote_sha256


DOMAIN_ROOT = f"{ACCOUNT_ROOT}/domains/techgeekstudio.com"
API_ROOT = f"{DOMAIN_ROOT}/public_html/api"
OUTPUT = Path(os.environ.get("RUNTIME_AUDIT_OUTPUT", "hostinger-runtime-audit.json"))
TOKEN_PATTERN = re.compile(r"(?:[?&](?:token|key|secret)=|X-Cron-Token)", re.IGNORECASE)


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def classify_cron_line(line: str) -> dict | None:
    stripped = line.strip()
    if not stripped or stripped.startswith("#"):
        return None

    if stripped.startswith("@"):
        parts = stripped.split(None, 1)
        schedule = parts[0]
        command = parts[1] if len(parts) == 2 else ""
    else:
        parts = stripped.split(None, 5)
        schedule = " ".join(parts[:5]) if len(parts) >= 5 else "invalid"
        command = parts[5] if len(parts) == 6 else ""

    lowered = command.lower()
    if "cron-runner.php" in lowered:
        kind = "web_cron_runner"
    elif "artisan" in lowered and "schedule:run" in lowered:
        kind = "artisan_schedule_run"
    elif "social-autopilot" in lowered:
        kind = "social_autopilot"
    else:
        kind = "other"

    php_match = re.search(r"/opt/alt/(php\d+)/", lowered)
    return {
        "schedule": schedule,
        "kind": kind,
        "contains_url_or_header_secret": bool(TOKEN_PATTERN.search(command)),
        "uses_https": "https://" in lowered,
        "php_runtime": php_match.group(1) if php_match else None,
    }


def read_env_metadata(sftp) -> dict:
    path = f"{API_ROOT}/.env"
    wanted = {
        "APP_ENV",
        "APP_DEBUG",
        "APP_KEY",
        "CRON_SECRET",
        "DB_PASSWORD",
        "MAIL_PASSWORD",
    }
    values: dict[str, str] = {}
    try:
        with sftp.open(path, "rb") as handle:
            for raw_line in handle:
                line = raw_line.decode("utf-8", "replace").strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                key, value = line.split("=", 1)
                key = key.strip()
                if key in wanted:
                    values[key] = value.strip().strip('"').strip("'")
    except FileNotFoundError:
        return {"exists": False}

    return {
        "exists": True,
        "app_env_is_production": values.get("APP_ENV", "").lower() == "production",
        "app_debug_is_disabled": values.get("APP_DEBUG", "").lower() in {"false", "0", "off", "no"},
        "app_key_present": bool(values.get("APP_KEY")),
        "cron_secret_present": bool(values.get("CRON_SECRET")),
        "cron_secret_at_least_32_chars": len(values.get("CRON_SECRET", "")) >= 32,
        "database_password_present": bool(values.get("DB_PASSWORD")),
        "mail_password_present": bool(values.get("MAIL_PASSWORD")),
    }


def file_state(sftp, remote_path: str, local_path: Path | None = None) -> dict:
    try:
        attrs = sftp.lstat(remote_path)
    except FileNotFoundError:
        return {"exists": False}
    if stat.S_ISLNK(attrs.st_mode):
        return {"exists": True, "regular": False, "symlink": True}
    if not stat.S_ISREG(attrs.st_mode):
        return {"exists": True, "regular": False, "symlink": False}
    remote_hash = remote_sha256(sftp, remote_path)
    result = {"exists": True, "regular": True, "sha256": remote_hash}
    if local_path is not None and local_path.is_file():
        local_hash = hashlib.sha256(local_path.read_bytes()).hexdigest()
        result["matches_repository"] = remote_hash == local_hash
    return result


def authorized_key_count(sftp) -> int | None:
    path = f"{ACCOUNT_ROOT}/.ssh/authorized_keys"
    try:
        with sftp.open(path, "rb") as handle:
            return sum(
                1
                for raw_line in handle
                if raw_line.strip() and not raw_line.lstrip().startswith(b"#")
            )
    except FileNotFoundError:
        return None


def main() -> int:
    client, sftp = connect()
    try:
        _, stdout, stderr = client.exec_command("crontab -l 2>/dev/null")
        raw_crontab = stdout.read().decode("utf-8", "replace")
        cron_exit = stdout.channel.recv_exit_status()
        stderr.read()
        cron_entries = [
            entry
            for line in raw_crontab.splitlines()
            if (entry := classify_cron_line(line)) is not None
        ]

        report = {
            "generated_at": utc_now(),
            "account": os.environ.get("SFTP_USER"),
            "read_only": True,
            "crontab": {
                "read_succeeded": cron_exit == 0,
                "entry_count": len(cron_entries),
                "entries": cron_entries,
            },
            "environment": read_env_metadata(sftp),
            "authentication": {
                "authorized_key_entries": authorized_key_count(sftp),
            },
            "php_runtimes": {},
            "deployed_security_files": {
                "cron_runner": file_state(
                    sftp,
                    f"{API_ROOT}/public/cron-runner.php",
                    Path("backend/public/cron-runner.php"),
                ),
                "cron_guard": file_state(
                    sftp,
                    f"{API_ROOT}/app/Support/CronRequestGuard.php",
                    Path("backend/app/Support/CronRequestGuard.php"),
                ),
            },
        }

        for version in ("php82", "php83", "php84"):
            path = f"/opt/alt/{version}/usr/bin/php"
            try:
                attrs = sftp.lstat(path)
                report["php_runtimes"][version] = stat.S_ISREG(attrs.st_mode)
            except (FileNotFoundError, PermissionError, OSError):
                report["php_runtimes"][version] = None
    finally:
        sftp.close()
        client.close()

    OUTPUT.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps({
        "cron_entries": report["crontab"]["entry_count"],
        "web_cron_entries": sum(e["kind"] == "web_cron_runner" for e in cron_entries),
        "direct_scheduler_entries": sum(e["kind"] == "artisan_schedule_run" for e in cron_entries),
        "cron_secret_strong": report["environment"].get("cron_secret_at_least_32_chars", False),
        "deployed_cron_fix_matches_repository": report["deployed_security_files"]["cron_runner"].get("matches_repository", False),
        "deployed_guard_matches_repository": report["deployed_security_files"]["cron_guard"].get("matches_repository", False),
        "authorized_key_entries": report["authentication"]["authorized_key_entries"],
    }, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
