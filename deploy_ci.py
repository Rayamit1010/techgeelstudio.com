# -*- coding: utf-8 -*-
"""
CI-compatible SFTP deploy script.
Reads credentials and paths from environment variables — safe for GitHub Actions.
Usage: python deploy_ci.py
Env vars required:
  SFTP_HOST, SFTP_PORT, SFTP_USER, SFTP_PASSWORD
  LOCAL_OUT  (optional, default: ./frontend/out)
  REMOTE_ROOT (optional, default: /home/u604181275/domains/techgeekstudio.com/public_html)
"""
import paramiko, os, sys

HOST        = os.environ.get('SFTP_HOST', '92.112.189.51')
PORT        = int(os.environ.get('SFTP_PORT', '65002'))
USER        = os.environ.get('SFTP_USER', '')
PASSWORD    = os.environ.get('SFTP_PASSWORD', '')
LOCAL_OUT   = os.environ.get('LOCAL_OUT', './frontend/out')
REMOTE_ROOT = os.environ.get('REMOTE_ROOT', '/home/u604181275/domains/techgeekstudio.com/public_html')
BATCH_SIZE  = 25

if not USER or not PASSWORD:
    print('ERROR: SFTP_USER and SFTP_PASSWORD env vars are required.')
    sys.exit(1)

if not os.path.isdir(LOCAL_OUT):
    print(f'ERROR: LOCAL_OUT directory not found: {LOCAL_OUT}')
    sys.exit(1)

def make_sftp():
    c = paramiko.SSHClient()
    c.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    c.connect(HOST, port=PORT, username=USER, password=PASSWORD, timeout=30)
    return c, c.open_sftp()

def ensure_dir(sftp, p):
    try:
        sftp.stat(p)
    except FileNotFoundError:
        ensure_dir(sftp, os.path.dirname(p))
        try:
            sftp.mkdir(p)
        except Exception:
            pass

def collect(local_root, remote_root, allowed_exts=None, skip_dirs=None):
    skip_dirs = skip_dirs or set()
    pairs = []
    for root, dirs, files in os.walk(local_root):
        dirs[:] = [d for d in dirs if d not in skip_dirs]
        for f in files:
            if allowed_exts and not any(f.endswith(e) for e in allowed_exts):
                continue
            lp  = os.path.join(root, f)
            rel = os.path.relpath(lp, local_root).replace('\\', '/')
            rp  = remote_root + '/' + rel
            pairs.append((lp, rp))
    return pairs

def upload_batch(pairs, label):
    c, sftp = make_sftp()
    ok = err = 0
    for lp, rp in pairs:
        try:
            ensure_dir(sftp, os.path.dirname(rp))
            sftp.put(lp, rp)
            ok += 1
        except Exception as ex:
            print(f'  ERR {rp}: {ex}')
            err += 1
    sftp.close(); c.close()
    print(f'  {label}: {ok} ok, {err} err')
    return ok, err

# ── Collect files ──────────────────────────────────────────────────────────────

static_dir    = os.path.join(LOCAL_OUT, '_next', 'static')
static_remote = REMOTE_ROOT + '/_next/static'
static_pairs  = collect(static_dir, static_remote,
                        allowed_exts=['.js', '.css', '.json', '.woff2', '.woff', '.ttf', '.png', '.svg'])

page_pairs = []
for root, dirs, files in os.walk(LOCAL_OUT):
    dirs[:] = [d for d in dirs if d != '_next']
    for f in files:
        lp  = os.path.join(root, f)
        rel = os.path.relpath(lp, LOCAL_OUT).replace('\\', '/')
        rp  = REMOTE_ROOT + '/' + rel
        if (f.endswith('.html') or f.endswith('.xml') or f == 'robots.txt'
                or f.endswith('.png') or f.endswith('.jpg') or f.endswith('.svg')):
            page_pairs.append((lp, rp))

all_pairs = static_pairs + page_pairs
total = len(all_pairs)
print(f'Static assets : {len(static_pairs)}')
print(f'HTML/XML pages: {len(page_pairs)}')
print(f'Total         : {total}')
print()

# ── Upload in batches ──────────────────────────────────────────────────────────
total_ok = total_err = 0
for i in range(0, total, BATCH_SIZE):
    batch_num = i // BATCH_SIZE + 1
    batch     = all_pairs[i:i + BATCH_SIZE]
    label     = f'Batch {batch_num:02d} ({i+1}-{min(i+BATCH_SIZE, total)}/{total})'
    o, e = upload_batch(batch, label)
    total_ok += o
    total_err += e

print()
print(f'DONE - {total_ok} uploaded, {total_err} errors')
if total_err:
    print('Some files failed - re-run to retry (safe to re-upload).')
    sys.exit(1)
