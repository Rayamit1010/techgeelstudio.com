#!/usr/bin/env python3
"""
Propagate a rotated Hostinger password to every place that consumes it.

WHY THIS EXISTS
---------------
One 11-character secret is the hosting panel login, the SSH/SFTP password and
the SMTP password for hello@techgeekstudio.com. It sat in cleartext in
CLAUDE.md and is still present in git history (commits 10a9ddd and 3c83e11),
so it needs rotating. The database password is a *different* value and is not
affected.

Rotating it by hand has already gone wrong once in a way that was invisible for
weeks: production reads BOTH .env and .env.production, and for any key present
in both, .env.production wins. Updating only one file leaves the app
authenticating with the stale value and failing 535 on every send — silently,
because a failed notification looks exactly like "no leads".

This script updates every consumer, rebuilds the config cache, and then proves
the new credential actually authenticates before declaring success.

USAGE
-----
    1. Rotate the password in the Hostinger panel yourself (hPanel -> Hosting ->
       Change Password). This script does NOT change it for you.
    2. Put the NEW value in an environment variable, so it never lands in shell
       history or a process list:

           export TGS_NEW_MAIL_PASSWORD='...'        # bash
           $env:TGS_NEW_MAIL_PASSWORD = '...'        # PowerShell

    3. python rotate_mail_password.py

The script never prints the password. It reports lengths and short hashes only.
"""

import os
import sys
import hashlib
import datetime

try:
    import paramiko
except ImportError:
    sys.exit("paramiko is required:  pip install paramiko")

HOST, PORT, USER = "92.112.189.51", 65002, "u604181275"
REMOTE = f"/home/{USER}/domains/techgeekstudio.com/public_html/api"
PHP = "/opt/alt/php84/usr/bin/php"
REPO_ROOT = os.path.dirname(os.path.abspath(__file__))
KEY = os.path.join(REPO_ROOT, ".deploy-key", "gh-deploy-key")

# Every file holding MAIL_PASSWORD. Both server env files matter: .env.production
# shadows .env, so missing either leaves a stale credential in charge.
REMOTE_ENV_FILES = [f"{REMOTE}/.env", f"{REMOTE}/.env.production"]
LOCAL_ENV_FILES = [os.path.join(REPO_ROOT, "backend", ".env.production")]


def fp(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()[:8]


def replace_key(text: str, key: str, value: str) -> str:
    """Set key=value, replacing an existing line or appending if absent."""
    out, done = [], False
    for line in text.splitlines():
        if line.startswith(f"{key}="):
            out.append(f"{key}={value}")
            done = True
        else:
            out.append(line)
    if not done:
        out.append(f"{key}={value}")
    return "\n".join(out) + "\n"


def main() -> int:
    new = os.environ.get("TGS_NEW_MAIL_PASSWORD", "")
    if not new:
        return int(bool(sys.stderr.write(
            "TGS_NEW_MAIL_PASSWORD is not set. Read the docstring at the top of "
            "this file.\n")) or 1)
    if len(new) < 8:
        return int(bool(sys.stderr.write("Refusing: that password is under 8 characters.\n")) or 1)

    print(f"  new credential: len={len(new)} fp={fp(new)}")
    stamp = datetime.datetime.now().strftime("%Y%m%d%H%M%S")

    if not os.path.isfile(KEY):
        return int(bool(sys.stderr.write(f"Missing deploy key at {KEY}\n")) or 1)

    pkey = paramiko.Ed25519Key.from_private_key_file(KEY)
    ssh = paramiko.SSHClient()
    ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    ssh.connect(HOST, port=PORT, username=USER, pkey=pkey, timeout=60,
                look_for_keys=False, allow_agent=False)
    sftp = ssh.open_sftp()

    print("\n  updating server env files")
    for path in REMOTE_ENV_FILES:
        try:
            with sftp.open(path) as fh:
                text = fh.read().decode("utf-8", "replace")
        except IOError:
            print(f"    {os.path.basename(path)}: absent, skipped")
            continue
        backup = f"{path}.bak-{stamp}"
        with sftp.open(backup, "w") as fh:
            fh.write(text)
        # A backup of a secrets file is a secrets file. Newly created files
        # inherit the umask and land 644 — world-readable, and on shared
        # hosting "world" includes other tenants. Nine such backups had
        # accumulated before anyone noticed.
        sftp.chmod(backup, 0o600)
        with sftp.open(path, "w") as fh:
            fh.write(replace_key(text, "MAIL_PASSWORD", new))
        sftp.chmod(path, 0o600)
        with sftp.open(path) as fh:
            back = fh.read().decode("utf-8", "replace")
        ok = any(l == f"MAIL_PASSWORD={new}" for l in back.splitlines())
        print(f"    {os.path.basename(path)}: {'updated' if ok else 'WRITE FAILED'}")

    print("\n  updating local files")
    for path in LOCAL_ENV_FILES:
        if not os.path.isfile(path):
            print(f"    {path}: absent, skipped")
            continue
        text = open(path, encoding="utf-8").read()
        backup = f"{path}.bak-{stamp}"
        open(backup, "w", encoding="utf-8").write(text)
        open(path, "w", encoding="utf-8").write(replace_key(text, "MAIL_PASSWORD", new))
        for f in (backup, path):
            try:
                os.chmod(f, 0o600)
            except OSError:
                pass    # Windows ACLs differ; not fatal
        print(f"    {os.path.relpath(path, REPO_ROOT)}: updated")

    creds = os.path.join(REPO_ROOT, ".deploy-credentials")
    if os.path.isfile(creds):
        text = open(creds, encoding="utf-8").read()
        open(f"{creds}.bak-{stamp}", "w", encoding="utf-8").write(text)
        open(creds, "w", encoding="utf-8").write(replace_key(text, "SFTP_PASSWORD", new))
        print("    .deploy-credentials: updated")

    def sh(cmd, timeout=600):
        _, out, err = ssh.exec_command(f"cd {REMOTE} && {cmd}", timeout=timeout)
        return (out.read() + err.read()).decode("utf-8", "replace").strip()

    print("\n  rebuilding config cache")
    # env() returns null once the cache is built, so the cache must be rebuilt
    # or the app keeps serving the old value from the compiled config.
    sh(f"{PHP} artisan config:clear")
    sh(f"{PHP} artisan config:cache")

    print("\n  verifying the new credential actually authenticates")
    probe = (
        "<?php require 'vendor/autoload.php'; $a = require 'bootstrap/app.php';\n"
        "$a->make(Illuminate\\Contracts\\Console\\Kernel::class)->bootstrap();\n"
        "try { Illuminate\\Support\\Facades\\Mail::raw('Password rotation check.',\n"
        "  fn($m) => $m->to(config('services.admin.cc_email', 'rayamit1010@gmail.com'))\n"
        "    ->subject('SMTP rotation verified')); echo 'AUTH OK'; }\n"
        "catch (\\Throwable $e) { echo 'AUTH FAILED: ' . mb_substr($e->getMessage(), 0, 120); }\n"
    )
    with sftp.open(f"{REMOTE}/_rotcheck.php", "w") as fh:
        fh.write(probe)
    result = sh(f"{PHP} _rotcheck.php; rm -f _rotcheck.php")
    print(f"    {result}")

    sftp.close()
    ssh.close()

    if "AUTH OK" not in result:
        print("\n  ROTATION INCOMPLETE — the new password did not authenticate.")
        print("  Backups are alongside each file, suffixed .bak-" + stamp)
        return 1

    print("\n  Done. A confirmation email was sent to the admin CC address.")
    print("  Remaining by hand: the GitHub Actions SFTP secret, if it uses the")
    print("  password rather than the deploy key.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
