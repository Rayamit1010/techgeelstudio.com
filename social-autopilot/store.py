"""Get/put a small JSON state file in the site's /social dir over SFTP (paramiko).

Used for the post-history / learning state (history.json). Mirrors the connection
in upload_image.py. All credentials come from the environment (CI secrets):
  SFTP_HOST, SFTP_PORT, SFTP_USER, SFTP_PASS, [REMOTE_SOCIAL_DIR]

Usage:
  python store.py get <name>          # prints file contents to stdout (empty if missing)
  python store.py put <name>          # writes stdin to the file (creates dir if needed)
"""
import os
import sys
import paramiko

HOST = os.environ["SFTP_HOST"]
PORT = int(os.environ.get("SFTP_PORT") or "65002")
USER = os.environ["SFTP_USER"]
PW = os.environ["SFTP_PASS"]
# Path RELATIVE to the chrooted SFTP home (see upload_image.py note).
# See upload_image.py: an unset GitHub `vars.X` arrives as "", not missing.
RDIR = os.environ.get("REMOTE_SOCIAL_DIR") or "domains/techgeekstudio.com/public_html/social"

action = sys.argv[1]
name = sys.argv[2]
remote = RDIR.rstrip("/") + "/" + name

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect(HOST, port=PORT, username=USER, password=PW, timeout=30)
sftp = client.open_sftp()
try:
    if action == "get":
        try:
            with sftp.open(remote, "r") as f:
                sys.stdout.write(f.read().decode("utf-8"))
        except IOError:
            sys.stdout.write("")   # not found → empty, caller treats as no history
    elif action == "put":
        data = sys.stdin.buffer.read()
        try:
            sftp.stat(RDIR)
        except IOError:
            sftp.mkdir(RDIR)
        with sftp.open(remote, "w") as f:
            f.write(data)
    else:
        sys.stderr.write("unknown action: " + action + "\n")
        sys.exit(2)
finally:
    sftp.close()
    client.close()
