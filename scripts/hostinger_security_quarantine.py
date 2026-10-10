#!/usr/bin/env python3
"""Audit or recoverably quarantine a fixed set of Hostinger incident files.

The candidate list is intentionally immutable and hash locked. Audit mode is
read-only. Quarantine mode requires an explicit environment confirmation and
moves exact hash matches outside every public web root; it never deletes them.
"""

from __future__ import annotations

import argparse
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

import paramiko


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


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def load_private_key():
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
    host = os.environ["SFTP_HOST"]
    port = int(os.environ.get("SFTP_PORT", "22"))
    user = os.environ["SFTP_USER"]
    password = os.environ.get("SFTP_PASSWORD", "")
    key = load_private_key()
    if user != ACCOUNT:
        raise RuntimeError(f"Refusing unexpected Hostinger account: {user}")
    if key is None and not password:
        raise RuntimeError("SFTP_KEY or SFTP_PASSWORD must be configured")

    last_error = None
    for attempt in range(1, retries + 1):
        client = paramiko.SSHClient()
        client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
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


def inspect_candidate(sftp, relative_path: str, expected_hash: str) -> dict:
    source = posixpath.join(ACCOUNT_ROOT, "domains/techgeekstudio.com", relative_path)
    record = {
        "relative_path": relative_path,
        "source": source,
        "expected_sha256": expected_hash,
        "status": "unknown",
    }
    try:
        attrs = sftp.lstat(source)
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
    destination = posixpath.join(QUARANTINE_ROOT, incident_id, record["relative_path"])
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
    if not re.fullmatch(r"[A-Za-z0-9._-]+", args.incident_id):
        parser.error("incident ID contains unsafe characters")
    return args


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
    try:
        for relative_path, expected_hash in CANDIDATES.items():
            record = inspect_candidate(sftp, relative_path, expected_hash)
            if args.mode == "quarantine":
                quarantine_candidate(sftp, record, args.incident_id)
            evidence["records"].append(record)
    finally:
        sftp.close()
        client.close()

    evidence["completed_at"] = utc_now()
    EVIDENCE_PATH.write_text(json.dumps(evidence, indent=2), encoding="utf-8")
    print(json.dumps({
        "mode": args.mode,
        "results": {status: sum(r["status"] == status for r in evidence["records"])
                    for status in sorted({r["status"] for r in evidence["records"]})},
    }, indent=2))

    unsafe = {"hash_mismatch", "refused_non_regular_file", "refused_destination_exists", "unknown"}
    return 1 if any(record["status"] in unsafe for record in evidence["records"]) else 0


if __name__ == "__main__":
    sys.exit(main())
