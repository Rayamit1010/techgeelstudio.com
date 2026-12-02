"""Deploy social-autopilot/ to the Hostinger server and install its deps.

Posting moved off GitHub Actions because GitHub's scheduler is best-effort and
was firing the daily job 1-3 hours after the 11:00 IST target. The host's own
cron fires on the minute.

Uploads the app (never node_modules — sharp ships platform-specific binaries,
so they must be installed ON the server), runs npm install there, and makes the
cron entry point executable. Secrets are NOT touched: they live in
~/.techgeekstudio-social.env, outside the app dir, so redeploys can't clobber
them.

Usage: python deploy_social.py
"""
import os
import re
import sys
import time

import paramiko

HOST = os.environ.get("SFTP_HOST", "92.112.189.51")
PORT = int(os.environ.get("SFTP_PORT", "65002"))
USER = os.environ.get("SFTP_USER", "u604181275")

LOCAL = "B:/Techgeekstudio/social-autopilot"
REMOTE = f"/home/{USER}/social-autopilot"
NODE_DIR = "/opt/alt/alt-nodejs22/root/usr/bin"

SKIP_DIRS = {"node_modules", ".git", "__pycache__"}
SKIP_FILES = {"cron.log", ".env", "package-lock.json.bak"}

password = os.environ.get("SFTP_PASSWORD")
if not password:
    # fall back to the existing deploy script rather than duplicating the secret
    with open("B:/Techgeekstudio/deploy_backend.py", encoding="utf-8") as fh:
        m = re.search(r'^PASS\s*=\s*"([^"]+)"', fh.read(), re.M)
    if not m:
        sys.exit("SFTP_PASSWORD not set and no password found in deploy_backend.py")
    password = m.group(1)

client = None
sftp = None


def connect():
    """(Re)open the connection. Hostinger drops SFTP sessions readily, so every
    transfer has to be able to re-establish rather than abort the deploy."""
    global client, sftp
    last = None
    for attempt in range(5):
        try:
            c = paramiko.SSHClient()
            c.set_missing_host_key_policy(paramiko.AutoAddPolicy())
            c.connect(HOST, port=PORT, username=USER, password=password, timeout=45)
            client, sftp = c, c.open_sftp()
            return
        except Exception as exc:  # noqa: BLE001 - report and retry
            last = exc
            print(f"  connect attempt {attempt + 1} failed: {type(exc).__name__}")
            time.sleep(8 * (attempt + 1))
    raise SystemExit(f"could not connect: {last}")


connect()


def run(cmd, timeout=900):
    for attempt in range(3):
        try:
            _, out, err = client.exec_command(cmd, timeout=timeout)
            return (out.read() + err.read()).decode("utf-8", errors="replace").strip()
        except Exception:  # noqa: BLE001 - session died, reconnect and retry
            if attempt == 2:
                raise
            connect()
    return ""


def ensure_dir(path):
    try:
        sftp.stat(path)
    except IOError:
        try:
            sftp.mkdir(path)
        except IOError:
            pass


def put(local_path, remote_path):
    for attempt in range(4):
        try:
            sftp.put(local_path, remote_path)
            return True
        except Exception as exc:  # noqa: BLE001 - reconnect and retry
            print(f"  retry {attempt + 1} for {os.path.basename(remote_path)}: {type(exc).__name__}")
            time.sleep(4)
            connect()
            ensure_dir(os.path.dirname(remote_path))
    return False


ensure_dir(REMOTE)

uploaded = failed = 0
for root, dirs, files in os.walk(LOCAL):
    dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
    rel = os.path.relpath(root, LOCAL).replace("\\", "/")
    remote_dir = REMOTE if rel == "." else f"{REMOTE}/{rel}"
    ensure_dir(remote_dir)
    for name in files:
        if name in SKIP_FILES or name.endswith((".jpg", ".png")):
            continue
        if put(os.path.join(root, name), f"{remote_dir}/{name}"):
            uploaded += 1
        else:
            failed += 1
            print(f"  FAILED: {rel}/{name}")
        time.sleep(0.15)   # ease off; bursts of small writes trigger the resets

print(f"uploaded {uploaded} file(s) to {REMOTE}" + (f" ({failed} FAILED)" if failed else ""))

# sharp must be built/downloaded for THIS platform, so install on the server.
print("installing dependencies (sharp fetches platform binaries)...")
# PATH must include the node bin dir: sharp's postinstall shells out to bare
# `node` (install/check), which fails with "node: command not found" when npm is
# invoked by absolute path alone.
print(run(
    f"cd {REMOTE} && PATH={NODE_DIR}:$PATH {NODE_DIR}/npm install --omit=dev --no-audit --no-fund 2>&1 | tail -4"
))

# cron needs the entry point executable, and CRLF from Windows breaks the shebang.
run(f"cd {REMOTE} && sed -i 's/\\r$//' run-on-server.sh && chmod +x run-on-server.sh")
print("entry point:", run(f"ls -l {REMOTE}/run-on-server.sh"))

print("\nsanity check — node + sharp on the server:")
print(run(f"cd {REMOTE} && {NODE_DIR}/node -e \"require('sharp');console.log('sharp OK, node '+process.version)\" 2>&1 | tail -2"))

sftp.close()
client.close()
