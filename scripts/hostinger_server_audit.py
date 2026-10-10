#!/usr/bin/env python3
"""
Create a read-only Hostinger server inventory and a filtered source snapshot.

The script deliberately never calls SFTP write/delete/rename/mkdir methods.
Secrets, databases, logs, caches, dependencies, private uploads, archives and
large/generated assets are inventoried only or excluded from the snapshot.
"""

from __future__ import annotations

import fnmatch
import hashlib
import io
import json
import os
import posixpath
import stat
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

import paramiko


HOST = os.environ["SFTP_HOST"]
PORT = int(os.environ.get("SFTP_PORT", "22"))
USER = os.environ["SFTP_USER"]
PASSWORD = os.environ.get("SFTP_PASSWORD", "")
KEY_TEXT = os.environ.get("SFTP_KEY", "")
KEY_PASSPHRASE = os.environ.get("SFTP_KEY_PASSPHRASE") or None
REMOTE_ROOT = os.environ.get(
    "AUDIT_REMOTE_ROOT",
    f"/home/{USER}/domains/techgeekstudio.com",
).rstrip("/")
OUTPUT_ROOT = Path(os.environ.get("AUDIT_OUTPUT", "audit-output"))
SOURCE_ROOT = OUTPUT_ROOT / "source"
MAX_FILE_BYTES = int(os.environ.get("AUDIT_MAX_FILE_BYTES", str(5 * 1024 * 1024)))
MAX_TOTAL_BYTES = int(os.environ.get("AUDIT_MAX_TOTAL_BYTES", str(100 * 1024 * 1024)))
MAX_FILES = int(os.environ.get("AUDIT_MAX_FILES", "30000"))

SOURCE_EXTENSIONS = {
    ".php", ".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx",
    ".css", ".scss", ".sass", ".less", ".html", ".htm", ".xml",
    ".json", ".yml", ".yaml", ".md", ".txt", ".sh", ".py",
}
SOURCE_NAMES = {
    "artisan", "composer.json", "composer.lock", "package.json",
    "package-lock.json", "pnpm-lock.yaml", "yarn.lock", ".htaccess",
}
BLOCKED_FILE_GLOBS = {
    ".env", ".env.*", "*.pem", "*.p12", "*.pfx", "*.key", "*.crt",
    "*.cer", "*.csr", "id_rsa*", "id_ed25519*", ".npmrc", ".pypirc",
    ".netrc", "auth.json", "wp-config.php", "*.sql", "*.sql.gz",
    "*.sqlite", "*.sqlite3", "*.db", "*.dump", "*.bak", "*.zip",
    "*.tar", "*.tar.gz", "*.tgz", "*.7z", "*.rar",
}
BLOCKED_NAME_FRAGMENTS = {
    "credential", "service-account", "service_account", "private-key",
    "private_key",
}
BLOCKED_DIR_NAMES = {
    ".git", ".svn", ".hg", "node_modules", "vendor", "uploads", "upload",
    "backups", "backup", "logs", "sessions", "tmp", "temp", ".cache",
}
GENERATED_DIR_NAMES = {".next", "_next", "dist", "build", "coverage"}
PRIORITY_SOURCE_PREFIXES = (
    "public_html/api/",
    "public_html/social-autopilot/",
)
EMAIL_ROUTE_PREFIX = "public_html/dashboard/email/"
BLOCKED_SNAPSHOT_PREFIXES = (
    "public_html/api/storage/",
)
BLOCKED_DIR_SUFFIXES = {
    "storage/logs", "storage/framework/cache", "storage/framework/sessions",
    "storage/framework/views", "bootstrap/cache", "wp-content/uploads",
}


def utc_iso(timestamp: int | float) -> str:
    return datetime.fromtimestamp(timestamp, timezone.utc).isoformat()


def load_private_key():
    if not KEY_TEXT:
        return None
    errors = []
    for key_class in (
        paramiko.Ed25519Key,
        paramiko.RSAKey,
        paramiko.ECDSAKey,
    ):
        try:
            return key_class.from_private_key(
                io.StringIO(KEY_TEXT),
                password=KEY_PASSPHRASE,
            )
        except Exception as exc:  # key formats intentionally tried in sequence
            errors.append(type(exc).__name__)
    raise RuntimeError(
        "SFTP_KEY exists but could not be parsed; attempted Ed25519, RSA and ECDSA"
    )


def connect(retries: int = 6):
    key = load_private_key()
    if key is None and not PASSWORD:
        raise RuntimeError("SFTP_KEY or SFTP_PASSWORD must be configured")

    last_error = None
    for attempt in range(1, retries + 1):
        client = paramiko.SSHClient()
        client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        try:
            kwargs = {
                "hostname": HOST,
                "port": PORT,
                "username": USER,
                "timeout": 60,
                "banner_timeout": 30,
                "auth_timeout": 30,
                "look_for_keys": False,
                "allow_agent": False,
            }
            if key is not None:
                kwargs["pkey"] = key
            else:
                kwargs["password"] = PASSWORD
            client.connect(**kwargs)
            sftp = client.open_sftp()
            sftp.get_channel().settimeout(120)
            print(f"Connected using {'SSH key' if key is not None else 'password'} authentication.")
            return client, sftp
        except Exception as exc:
            client.close()
            last_error = exc
            if attempt < retries:
                delay = min(15 * (2 ** (attempt - 1)), 120)
                print(f"Connection attempt {attempt}/{retries} failed; retrying in {delay}s.")
                time.sleep(delay)

    raise RuntimeError(f"SFTP connection failed after {retries} attempts: {last_error}")


def normalise_relative(remote_path: str) -> str:
    relative = posixpath.relpath(remote_path, REMOTE_ROOT)
    if relative == ".":
        return ""
    if relative.startswith("../") or relative == "..":
        raise ValueError("Remote path escaped the configured audit root")
    return relative


def blocked_file(name: str) -> bool:
    lowered = name.lower()
    if any(fragment in lowered for fragment in BLOCKED_NAME_FRAGMENTS):
        return True
    return any(fnmatch.fnmatch(lowered, pattern.lower()) for pattern in BLOCKED_FILE_GLOBS)


def blocked_directory(relative_path: str) -> bool:
    lowered = relative_path.lower().strip("/")
    parts = {part.lower() for part in lowered.split("/") if part}
    if parts & BLOCKED_DIR_NAMES:
        return True
    return any(lowered.endswith(suffix) for suffix in BLOCKED_DIR_SUFFIXES)


def generated_directory(relative_path: str) -> bool:
    parts = {part.lower() for part in relative_path.split("/") if part}
    return bool(parts & GENERATED_DIR_NAMES)


def snapshot_candidate(relative_path: str, size: int) -> tuple[bool, str]:
    name = posixpath.basename(relative_path)
    lowered_path = relative_path.lower()
    if blocked_file(name):
        return False, "sensitive_or_archive"
    if generated_directory(posixpath.dirname(relative_path)):
        return False, "generated_output"
    if size > MAX_FILE_BYTES:
        return False, "file_size_cap"
    if any(lowered_path.startswith(prefix) for prefix in BLOCKED_SNAPSHOT_PREFIXES):
        return False, "private_runtime_data"

    extension = posixpath.splitext(name)[1].lower()
    is_source_type = (
        name.lower() in {item.lower() for item in SOURCE_NAMES}
        or extension in SOURCE_EXTENSIONS
    )

    # Prioritize actual application source. The remaining public_html tree is a
    # generated Next.js export and is useful in the manifest, but copying every
    # RSC/HTML payload consumes the artifact cap before Laravel source arrives.
    if any(lowered_path.startswith(prefix) for prefix in PRIORITY_SOURCE_PREFIXES):
        return (is_source_type, "source" if is_source_type else "non_source")

    # Preserve the compiled email route for the server-only dashboard check.
    if lowered_path.startswith(EMAIL_ROUTE_PREFIX):
        return (
            extension in {".html", ".txt", ".json"},
            "email_route" if extension in {".html", ".txt", ".json"} else "non_source",
        )

    # Root PHP/config files are security-relevant; social history is required
    # to validate what the server-side posting automation recorded.
    parent = posixpath.dirname(lowered_path)
    if parent == "public_html" and (extension == ".php" or name in {".htaccess", "robots.txt", "sitemap.xml"}):
        return True, "root_config"
    if lowered_path == "public_html/social/history.json":
        return True, "social_history"

    return False, "generated_site_output"


def directory_priority(relative_path: str) -> tuple[int, str]:
    lowered = relative_path.lower().rstrip("/") + "/"
    if lowered.startswith("public_html/api/"):
        return (0, lowered)
    if lowered.startswith("public_html/social-autopilot/"):
        return (1, lowered)
    if lowered.startswith(EMAIL_ROUTE_PREFIX):
        return (2, lowered)
    return (10, lowered)


def safe_local_path(relative_path: str) -> Path:
    candidate = SOURCE_ROOT.joinpath(*relative_path.split("/"))
    resolved_root = SOURCE_ROOT.resolve()
    resolved_candidate = candidate.resolve()
    if resolved_candidate != resolved_root and resolved_root not in resolved_candidate.parents:
        raise ValueError("Unsafe snapshot path")
    return candidate


def download_and_hash(sftp, remote_path: str, local_path: Path) -> str:
    local_path.parent.mkdir(parents=True, exist_ok=True)
    digest = hashlib.sha256()
    with sftp.open(remote_path, "rb") as remote_file, local_path.open("wb") as local_file:
        while True:
            chunk = remote_file.read(1024 * 1024)
            if not chunk:
                break
            digest.update(chunk)
            local_file.write(chunk)
    return digest.hexdigest()


def main() -> int:
    OUTPUT_ROOT.mkdir(parents=True, exist_ok=True)
    SOURCE_ROOT.mkdir(parents=True, exist_ok=True)

    manifest = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "remote_root": REMOTE_ROOT,
        "policy": {
            "read_only": True,
            "max_file_bytes": MAX_FILE_BYTES,
            "max_total_bytes": MAX_TOTAL_BYTES,
            "excluded_directory_names": sorted(BLOCKED_DIR_NAMES),
            "generated_directories_manifest_only": sorted(GENERATED_DIR_NAMES),
            "secret_contents_included": False,
        },
        "files": [],
        "directories_skipped": [],
        "symlinks_skipped": [],
        "errors": [],
        "summary": {},
    }

    client, sftp = connect()
    queue = [REMOTE_ROOT]
    snapshot_bytes = 0
    files_seen = 0
    files_snapshotted = 0

    try:
        while queue:
            remote_dir = queue.pop(0)
            relative_dir = normalise_relative(remote_dir)
            if relative_dir and blocked_directory(relative_dir):
                manifest["directories_skipped"].append(relative_dir)
                continue

            try:
                entries = sorted(sftp.listdir_attr(remote_dir), key=lambda item: item.filename.lower())
            except Exception as exc:
                manifest["errors"].append({
                    "path": relative_dir or ".",
                    "operation": "listdir",
                    "error": type(exc).__name__,
                })
                continue

            for entry in entries:
                if entry.filename in {".", ".."}:
                    continue
                remote_path = posixpath.join(remote_dir, entry.filename)
                relative_path = normalise_relative(remote_path)
                mode = entry.st_mode or 0

                if stat.S_ISLNK(mode):
                    manifest["symlinks_skipped"].append(relative_path)
                    continue

                if stat.S_ISDIR(mode):
                    if blocked_directory(relative_path):
                        manifest["directories_skipped"].append(relative_path)
                    else:
                        queue.append(remote_path)
                        queue.sort(key=lambda path: directory_priority(normalise_relative(path)))
                    continue

                if not stat.S_ISREG(mode):
                    continue

                files_seen += 1
                if files_seen > MAX_FILES:
                    manifest["errors"].append({
                        "path": relative_path,
                        "operation": "inventory",
                        "error": f"file_limit_{MAX_FILES}_reached",
                    })
                    queue.clear()
                    break

                size = int(entry.st_size or 0)
                should_snapshot, reason = snapshot_candidate(relative_path, size)
                record = {
                    "path": relative_path,
                    "size": size,
                    "modified_at": utc_iso(entry.st_mtime or 0),
                    "snapshot": False,
                    "snapshot_reason": reason,
                }

                if should_snapshot and snapshot_bytes + size <= MAX_TOTAL_BYTES:
                    try:
                        local_path = safe_local_path(relative_path)
                        record["sha256"] = download_and_hash(sftp, remote_path, local_path)
                        record["snapshot"] = True
                        record["snapshot_reason"] = "included"
                        snapshot_bytes += size
                        files_snapshotted += 1
                    except Exception as exc:
                        record["snapshot_reason"] = "download_error"
                        manifest["errors"].append({
                            "path": relative_path,
                            "operation": "download",
                            "error": type(exc).__name__,
                        })
                elif should_snapshot:
                    record["snapshot_reason"] = "total_size_cap"

                manifest["files"].append(record)
    finally:
        sftp.close()
        client.close()

    manifest["summary"] = {
        "files_inventoried": files_seen,
        "files_snapshotted": files_snapshotted,
        "snapshot_bytes": snapshot_bytes,
        "directories_skipped": len(manifest["directories_skipped"]),
        "symlinks_skipped": len(manifest["symlinks_skipped"]),
        "errors": len(manifest["errors"]),
    }

    manifest_path = OUTPUT_ROOT / "hostinger-manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    readme = OUTPUT_ROOT / "README-AUDIT.txt"
    readme.write_text(
        "Read-only Hostinger audit artifact.\n"
        "No server files were modified. Secret files, databases, dependencies, "
        "logs, caches, private uploads, archives and generated build directories "
        "were excluded from the source snapshot. See hostinger-manifest.json.\n",
        encoding="utf-8",
    )

    print(json.dumps(manifest["summary"], indent=2))
    if manifest["errors"]:
        print("Audit completed with non-fatal inventory/download errors.", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
