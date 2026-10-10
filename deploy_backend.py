"""
Upload changed backend PHP files to Hostinger.
Skips ALL env files (.env, .env.*), vendor/, storage/, database.sqlite.
"""
import base64, hashlib, os, sys

import paramiko

HOST = os.environ.get("SFTP_HOST", "92.112.189.51")
PORT = int(os.environ.get("SFTP_PORT", "65002"))
USER = os.environ.get("SFTP_USER", "u604181275")


DEFAULT_HOST_KEY_FINGERPRINTS = "SHA256:tkfbr+nemSQUrfdrMyKUmmXacFX4S8bdQhBZaCrc/wI,SHA256:agVN9cCpFPs774lJJhXxbLOSsZ/zSOrwjRntx7nIJ/E,SHA256:hGLPp+9STUdzLVZbck/dQCxxSmgVNZqycUVt0OfrNno"
EXPECTED_HOST_KEY_FINGERPRINTS = {
    value.strip()
    for value in os.environ.get(
        "SFTP_HOST_KEY_SHA256",
        DEFAULT_HOST_KEY_FINGERPRINTS,
    ).split(",")
    if value.strip()
}


class PinnedHostKeyPolicy(paramiko.MissingHostKeyPolicy):
    """Reject SSH servers whose public key is not explicitly pinned."""

    def missing_host_key(self, client, hostname, server_key):
        fingerprint = "SHA256:" + base64.b64encode(
            hashlib.sha256(server_key.asbytes()).digest()
        ).decode("ascii").rstrip("=")
        if fingerprint not in EXPECTED_HOST_KEY_FINGERPRINTS:
            raise paramiko.SSHException(
                "Hostinger SSH host key did not match a pinned fingerprint"
            )
        client.get_host_keys().add(hostname, server_key.get_name(), server_key)


REPO_ROOT      = os.path.dirname(os.path.abspath(__file__))
LOCAL_BACKEND  = os.environ.get("LOCAL_BACKEND", os.path.join(REPO_ROOT, "backend"))
REMOTE_BACKEND = f"/home/{USER}/domains/techgeekstudio.com/public_html/api"

# Directories/files to skip (server-specific)
SKIP_DIRS  = {"vendor", "storage", "node_modules", ".git", ".env"}

# NEVER upload an environment file. Only ".env" was skipped, so every deploy
# shipped the local backend/.env.production — a copy dated 19 May — straight
# over production's live one.
#
# That file is the one Laravel actually reads: .env sets APP_ENV=production, and
# Laravel loads .env.{APP_ENV} in preference when it exists. So the effect was
# that every backend deploy silently reset production's real configuration to a
# months-old snapshot, discarding any credential set since — including anything
# saved from the dashboard, which writes through EnvironmentManager.
#
# It is matched by prefix, not by exact name, so .env.production, .env.local,
# .env.backup and any future variant are all covered.
SKIP_FILES = {"database.sqlite"}


def _is_skipped(fname: str) -> bool:
    return fname in SKIP_FILES or fname == ".env" or fname.startswith(".env.")

# ── Credentials ───────────────────────────────────────────────────────────────
# The password used to be hardcoded here, which is why this file had to be
# gitignored — and that meant fixes to it lived on exactly one machine and could
# not be shared or reviewed.
#
# Key auth is preferred and is what should be used: it does not trip Hostinger's
# brute-force blocker (the actual cause of intermittent CI deploy failures) and
# there is no secret in this file to leak. Password auth remains as a fallback,
# read from the environment or from a gitignored local file — never from source.
DEFAULT_KEY = os.path.join(REPO_ROOT, ".deploy-key", "gh-deploy-key")
CRED_FILE   = os.path.join(REPO_ROOT, ".deploy-credentials")


def _password():
    """SFTP password from the environment, or a gitignored local file."""
    pw = os.environ.get("SFTP_PASSWORD") or os.environ.get("DEPLOY_PASS")
    if pw:
        return pw
    if os.path.isfile(CRED_FILE):
        for line in open(CRED_FILE, encoding="utf-8"):
            line = line.strip()
            if line.startswith("SFTP_PASSWORD="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    return None


def _connect():
    c = paramiko.SSHClient()
    c.set_missing_host_key_policy(PinnedHostKeyPolicy())

    key_path = os.environ.get("SFTP_KEY_PATH", DEFAULT_KEY)
    if os.path.isfile(key_path):
        for cls in (paramiko.Ed25519Key, paramiko.RSAKey, paramiko.ECDSAKey):
            try:
                pkey = cls.from_private_key_file(key_path)
            except Exception:
                continue
            try:
                c.connect(HOST, port=PORT, username=USER, pkey=pkey, timeout=30,
                          look_for_keys=False, allow_agent=False)
                print(f"Auth: SSH key ({os.path.basename(key_path)}) — no password used.")
                return c
            except Exception as e:
                print(f"  key auth failed ({cls.__name__}): {e}")
                break

    pw = _password()
    if not pw:
        sys.exit(
            "ERROR: no usable credential.\n"
            f"  Provide an SSH key at {key_path} (or set SFTP_KEY_PATH),\n"
            "  or set SFTP_PASSWORD in the environment,\n"
            f"  or put SFTP_PASSWORD=... in {CRED_FILE} (gitignored).\n"
            "  Key auth is preferred: it does not trip Hostinger's brute-force blocker."
        )
    c.connect(HOST, port=PORT, username=USER, password=pw, timeout=30)
    print("Auth: PASSWORD — consider switching to key auth (see .deploy-key/).")
    return c


client = _connect()
sftp = client.open_sftp()

def run(cmd):
    stdin, stdout, stderr = client.exec_command(cmd)
    return (stdout.read() + stderr.read()).decode("utf-8", errors="replace").strip()

def sftp_mkdir_p(sftp, remote_path):
    parts = []
    p = remote_path
    while p and p != "/":
        parts.insert(0, p)
        p = os.path.dirname(p)
    for path in parts:
        try:
            sftp.stat(path)
        except FileNotFoundError:
            try:
                sftp.mkdir(path)
            except Exception:
                pass

def upload_backend():
    total = 0
    for root, dirs, files in os.walk(LOCAL_BACKEND):
        # Filter skipped dirs
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]

        rel = os.path.relpath(root, LOCAL_BACKEND).replace("\\", "/")
        if rel == ".":
            remote_dir = REMOTE_BACKEND
        else:
            remote_dir = f"{REMOTE_BACKEND}/{rel}"

        # Create remote dir if needed
        try:
            sftp.stat(remote_dir)
        except FileNotFoundError:
            sftp_mkdir_p(sftp, remote_dir)

        for fname in files:
            if _is_skipped(fname):
                continue
            local_path = os.path.join(root, fname)
            remote_path = f"{remote_dir}/{fname}"
            try:
                sftp.put(local_path, remote_path)
                total += 1
                if total % 25 == 0:
                    print(f"  {total} files uploaded...")
            except Exception as e:
                print(f"  SKIP {remote_path}: {e}")
    return total

print("Uploading backend files...")
count = upload_backend()
print(f"Done — {count} files uploaded\n")

# Run artisan over SSH with the PHP CLI, NOT by curling a script the server
# serves to itself.
#
# The old path wrote run_artisan.php into the web root and fetched it with
# `curl https://techgeekstudio.com/run_artisan.php`. That request returned an
# empty body, so migrate / config:cache / route:cache silently did nothing on
# every deploy while the script still printed a success line. Config edits
# shipped inert, which is the real cause of the long-standing "new routes 404
# after a backend deploy, clear bootstrap/cache and re-cache by hand" symptom.
#
# The CLI binary is right there and is what every other task uses.
PHP_CLI = "/opt/alt/php84/usr/bin/php"

print("Running migrations and rebuilding caches (PHP CLI over SSH)...")

# config:clear before config:cache — caching on top of a stale cache is how a
# changed config file gets uploaded and then ignored.
artisan_steps = [
    ("migrate --force", True),
    ("config:clear", False),
    ("config:cache", True),
    ("route:clear", False),
    ("route:cache", True),
]

artisan_failed = []
for cmd, must_succeed in artisan_steps:
    out = run(f"cd {REMOTE_BACKEND} && {PHP_CLI} artisan {cmd} 2>&1; echo EXIT=$?")
    ok = "EXIT=0" in out
    body = out.replace("EXIT=0", "").strip() or "(no output)"
    print(f"  {'OK  ' if ok else 'FAIL'} artisan {cmd}: {body.splitlines()[-1][:110] if body else ''}")
    if not ok and must_succeed:
        artisan_failed.append(cmd)

if artisan_failed:
    print("\n  !! These steps FAILED: " + ", ".join(artisan_failed))
    print("     The files are uploaded but the app is NOT running them.")
    print("     Do not treat this deploy as complete.")

# Final check
print("\n=== API ping check ===")
print(run("curl -sk https://techgeekstudio.com/api/ping 2>/dev/null"))

sftp.close()
client.close()
