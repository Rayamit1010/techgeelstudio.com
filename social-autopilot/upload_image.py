"""Upload one file to the site's public/social dir over SFTP (paramiko).

The Node ssh2 client hangs on Hostinger's SSH key-exchange, so publish.js shells
out to this. All credentials come from the environment (set as CI secrets):
  SFTP_HOST, SFTP_PORT, SFTP_USER, SFTP_PASS, [REMOTE_SOCIAL_DIR], [PUBLIC_SOCIAL_BASE]
Usage: python upload_image.py <local_path> <remote_filename>   # prints the public URL
"""
import os
import sys
import paramiko

HOST = os.environ["SFTP_HOST"]
PORT = int(os.environ.get("SFTP_PORT", "65002"))
USER = os.environ["SFTP_USER"]
PW = os.environ["SFTP_PASS"]
# NOTE: the Hostinger SFTP user is chrooted to its home (/home/u604181275), so an
# ABSOLUTE path like /home/u604181275/domains/.../social does NOT resolve over SFTP
# and mkdir/put fail. Use the path RELATIVE to the SFTP home instead.
RDIR = os.environ.get("REMOTE_SOCIAL_DIR", "domains/techgeekstudio.com/public_html/social")
BASE = os.environ.get("PUBLIC_SOCIAL_BASE", "https://techgeekstudio.com/social").rstrip("/")

local, name = sys.argv[1], sys.argv[2]

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect(HOST, port=PORT, username=USER, password=PW, timeout=30)
sftp = client.open_sftp()
try:
    sftp.stat(RDIR)
except IOError:
    sftp.mkdir(RDIR)
sftp.put(local, RDIR + "/" + name)
sftp.close()
client.close()

print(BASE + "/" + name)
