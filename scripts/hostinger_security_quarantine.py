#!/usr/bin/env python3
"""Audit or recoverably quarantine a fixed set of Hostinger incident files.

The candidate list is intentionally immutable and hash locked. Audit mode is
read-only. Quarantine mode requires an explicit environment confirmation and
moves exact hash matches outside every public web root; it never deletes them.
"""

from __future__ import annotations

import argparse
import base64
import hashlib
import io
import json
import os
import posixpath
import re
import stat
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

ACCOUNT = "u604181275"
ACCOUNT_ROOT = f"/home/{ACCOUNT}"
QUARANTINE_ROOT = f"{ACCOUNT_ROOT}/.security-quarantine"
WRITE_CONFIRMATION = "QUARANTINE_CONFIRMED_INCIDENT_2026_10_10"
EVIDENCE_PATH = Path(os.environ.get("SECURITY_EVIDENCE", "security-evidence.json"))

CANDIDATES = {
    "public_html/wp-wheniruletheworld.php": "e35c245a503cb3b77f1c24f8df492f431de11bc426aef2fa5828978db5e84303",
    "public_html/home/u604181275/domains/techgeekstudio.com/public_html/wp-wheniruletheworld.php": "e35c245a503cb3b77f1c24f8df492f431de11bc426aef2fa5828978db5e84303",
    "public_html/api/public/reset_pw.php": "1ac55dd31410eb2ebfcc541df20ed964d33fddbcf41c4eeb8db03b72617c1892",
    "public_html/run_artisan.php": "4a187a5e32c0fdd8a4640879d4af921cf11843130f835c45c65068d3a52bc97a",
    "public_html/api/run_migrate_seo.php": "c9b926796f69daa1592a2104938ff8539ff3277f2243f988ea9f123f39a56f20",
    "public_html/api/public/test.php": "075368f947e7b5399efee4f002b99c8cdc704276e63b46adae9a46256ddf1eb8",
}
UNSAFE_PREFLIGHT_STATUSES = {
    "hash_mismatch",
    "refused_non_regular_file",
    "refused_destination_exists",
    "refused_unsafe_destination_parent",
    "unknown",
}


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def load_private_key():
    import paramiko

    key_text = os.environ.get("SFTP_KEY", "")
    if not key_text:
        return None
    passphrase = os.environ.get("SFTP_KEY_PASSPHRASE") or None
    for key_class in (paramiko.Ed25519Key, paramiko.RSAKey, paramiko.ECDSAKey):
        try:
            return key_class.from_private_key(io.StringIO(key_text), password=passphrase)
        except Exception:
            continue
    raise RuntimeError("SFTP_KEY is configured but could not be parsed")


def connect(retries: int = 6):
    import paramiko

    host = os.environ["SFTP_HOST"]
    port = int(os.environ.get("SFTP_PORT", "22"))
    user = os.environ["SFTP_USER"]
    password = os.environ.get("SFTP_PASSWORD", "")
    expected_host_keys = {
        value.strip()
        for value in os.environ.get("SFTP_HOST_KEY_SHA256", "").split(",")
        if value.strip()
    }
    key = load_private_key()
    if user != ACCOUNT:
        raise RuntimeError(f"Refusing unexpected Hostinger account: {user}")
    if key is None and not password:
        raise RuntimeError("SFTP_KEY or SFTP_PASSWORD must be configured")
    if not expected_host_keys:
        raise RuntimeError("SFTP_HOST_KEY_SHA256 must pin at least one Hostinger host key")

    class PinnedHostKeyPolicy(paramiko.MissingHostKeyPolicy):
        def missing_host_key(self, client, hostname, server_key):
            fingerprint = "SHA256:" + base64.b64encode(
                hashlib.sha256(server_key.asbytes()).digest()
            ).decode("ascii").rstrip("=")
            if fingerprint not in expected_host_keys:
                raise paramiko.SSHException("Hostinger host key did not match the pinned fingerprint")
            client.get_host_keys().add(hostname, server_key.get_name(), server_key)

    last_error = None
    for attempt in range(1, retries + 1):
        client = paramiko.SSHClient()
        client.set_missing_host_key_policy(PinnedHostKeyPolicy())
        try:
            kwargs = {
                "hostname": host,
                "port": port,
                "username": user,
                "timeout": 60,
                "banner_timeout": 30,
                "auth_timeout": 30,
                "look_for_keys": False,
                "allow_agent": False,
            }
            if key is not None:
                kwargs["pkey"] = key
            else:
                kwargs["password"] = password
            client.connect(**kwargs)
            sftp = client.open_sftp()
            sftp.get_channel().settimeout(120)
            return client, sftp
        except Exception as exc:
            client.close()
            last_error = exc
            if attempt < retries:
                time.sleep(min(15 * (2 ** (attempt - 1)), 120))
    raise RuntimeError(f"SFTP connection failed after {retries} attempts: {type(last_error).__name__}")


def remote_sha256(sftp, path: str) -> str:
    digest = hashlib.sha256()
    with sftp.open(path, "rb") as handle:
        while chunk := handle.read(1024 * 1024):
            digest.update(chunk)
    return digest.hexdigest()


def ensure_directory(sftp, path: str) -> None:
    current = "/"
    for part in path.strip("/").split("/"):
        current = posixpath.join(current, part)
        try:
            attrs = sftp.lstat(current)
            if not stat.S_ISDIR(attrs.st_mode):
                raise RuntimeError(f"Quarantine parent is not a directory: {current}")
        except FileNotFoundError:
            sftp.mkdir(current, mode=0o700)


def validate_incident_id(value: str) -> str:
    if (
        value in {".", ".."}
        or not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]{0,63}", value)
    ):
        raise ValueError("incident ID contains unsafe characters")
    return value


def contained_path(root: str, *parts: str) -> str:
    root = posixpath.normpath(root)
    candidate = posixpath.normpath(posixpath.join(root, *parts))
    if posixpath.commonpath((root, candidate)) != root or candidate == root:
        raise ValueError("remote path escaped its configured root")
    return candidate


def lstat_without_symlink_ancestors(sftp, path: str):
    path = contained_path(ACCOUNT_ROOT, posixpath.relpath(path, ACCOUNT_ROOT))
    current = ACCOUNT_ROOT
    root_attrs = sftp.lstat(current)
    if stat.S_ISLNK(root_attrs.st_mode) or not stat.S_ISDIR(root_attrs.st_mode):
        raise RuntimeError("Hostinger account root is not a real directory")
    for part in posixpath.relpath(path, ACCOUNT_ROOT).split("/"):
        current = posixpath.join(current, part)
        attrs = sftp.lstat(current)
        if stat.S_ISLNK(attrs.st_mode):
            raise RuntimeError(f"Refusing symlink in source path: {current}")
    return attrs


def destination_preflight(sftp, destination: str) -> str | None:
    destination = contained_path(
        QUARANTINE_ROOT,
        posixpath.relpath(destination, QUARANTINE_ROOT),
    )
    current = ACCOUNT_ROOT
    relative_parent = posixpath.relpath(posixpath.dirname(destination), ACCOUNT_ROOT)
    for part in relative_parent.split("/"):
        current = posixpath.join(current, part)
        try:
            attrs = sftp.lstat(current)
        except FileNotFoundError:
            break
        if stat.S_ISLNK(attrs.st_mode) or not stat.S_ISDIR(attrs.st_mode):
            return "refused_unsafe_destination_parent"
    try:
        sftp.lstat(destination)
    except FileNotFoundError:
        return None
    return "refused_destination_exists"


def inspect_candidate(sftp, relative_path: str, expected_hash: str) -> dict:
    source = posixpath.join(ACCOUNT_ROOT, "domains/techgeekstudio.com", relative_path)
    record = {
        "relative_path": relative_path,
        "source": source,
        "expected_sha256": expected_hash,
        "status": "unknown",
    }
    try:
        attrs = lstat_without_symlink_ancestors(sftp, source)
    except FileNotFoundError:
        record["status"] = "absent"
        return record
    if not stat.S_ISREG(attrs.st_mode):
        record["status"] = "refused_non_regular_file"
        return record
    actual_hash = remote_sha256(sftp, source)
    record.update({"size": attrs.st_size, "actual_sha256": actual_hash})
    record["status"] = "matched" if actual_hash == expected_hash else "hash_mismatch"
    return record


def quarantine_candidate(sftp, record: dict, incident_id: str) -> None:
    if record["status"] != "matched":
        return
    destination = contained_path(QUARANTINE_ROOT, incident_id, record["relative_path"])
    ensure_directory(sftp, posixpath.dirname(destination))
    try:
        sftp.lstat(destination)
    except FileNotFoundError:
        pass
    else:
        record["status"] = "refused_destination_exists"
        return
    sftp.rename(record["source"], destination)
    if remote_sha256(sftp, destination) != record["expected_sha256"]:
        raise RuntimeError(f"Post-move hash verification failed for {record['relative_path']}")
    try:
        sftp.lstat(record["source"])
    except FileNotFoundError:
        record.update({"status": "quarantined", "destination": destination})
        return
    raise RuntimeError(f"Source still exists after quarantine: {record['relative_path']}")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=("audit", "quarantine"), default="audit")
    parser.add_argument(
        "--incident-id",
        default=datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ"),
    )
    args = parser.parse_args()
    try:
        args.incident_id = validate_incident_id(args.incident_id)
    except ValueError as exc:
        parser.error(str(exc))
    return args


def write_evidence(evidence: dict) -> None:
    temporary = EVIDENCE_PATH.with_suffix(EVIDENCE_PATH.suffix + ".tmp")
    temporary.write_text(json.dumps(evidence, indent=2), encoding="utf-8")
    temporary.replace(EVIDENCE_PATH)


def preflight_failed(records: list[dict]) -> bool:
    return any(record["status"] in UNSAFE_PREFLIGHT_STATUSES for record in records)


def main() -> int:
    args = parse_args()
    if args.mode == "quarantine" and os.environ.get("PRODUCTION_WRITE_CONFIRMATION") != WRITE_CONFIRMATION:
        raise RuntimeError("Quarantine mode requires the exact production-write confirmation")

    evidence = {
        "generated_at": utc_now(),
        "account": ACCOUNT,
        "mode": args.mode,
        "incident_id": args.incident_id,
        "quarantine_root": QUARANTINE_ROOT if args.mode == "quarantine" else None,
        "records": [],
    }
    client, sftp = connect()
    exit_code = 0
    try:
        for relative_path, expected_hash in CANDIDATES.items():
            record = inspect_candidate(sftp, relative_path, expected_hash)
            if args.mode == "quarantine" and record["status"] == "matched":
                destination = contained_path(
                    QUARANTINE_ROOT,
                    args.incident_id,
                    record["relative_path"],
                )
                record["destination"] = destination
                destination_error = destination_preflight(sftp, destination)
                if destination_error:
                    record["status"] = destination_error
            evidence["records"].append(record)

        evidence["preflight_completed_at"] = utc_now()
        write_evidence(evidence)

        if preflight_failed(evidence["records"]):
            evidence["status"] = "preflight_failed_no_changes"
            exit_code = 1
        elif args.mode == "quarantine":
            for record in evidence["records"]:
                if record["status"] != "matched":
                    continue
                try:
                    quarantine_candidate(sftp, record, args.incident_id)
                except Exception as exc:
                    record["status"] = "quarantine_error"
                    record["error_type"] = type(exc).__name__
                    evidence["status"] = "partial_failure_review_evidence"
                    exit_code = 1
                    write_evidence(evidence)
                    break
                write_evidence(evidence)
            else:
                evidence["status"] = "quarantine_completed"
        else:
            evidence["status"] = "audit_completed"
    finally:
        sftp.close()
        client.close()

    evidence["completed_at"] = utc_now()
    write_evidence(evidence)
    print(json.dumps({
        "mode": args.mode,
        "results": {status: sum(r["status"] == status for r in evidence["records"])
                    for status in sorted({r["status"] for r in evidence["records"]})},
    }, indent=2))

    return exit_code


if __name__ == "__main__":
    sys.exit(main())
