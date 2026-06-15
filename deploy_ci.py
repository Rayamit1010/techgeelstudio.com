# -*- coding: utf-8 -*-
"""
CI-compatible SFTP deploy script.
Reads credentials and paths from environment variables — safe for GitHub Actions.
Uses a SINGLE persistent SFTP connection for all uploads (avoids repeated
handshakes that trigger Hostinger rate-limiting / timeouts).

Usage: python deploy_ci.py
Env vars required:
  SFTP_HOST, SFTP_PORT, SFTP_USER, SFTP_PASSWORD
  LOCAL_OUT   (optional, default: ./frontend/out)
  REMOTE_ROOT (optional, default: /home/u604181275/domains/techgeekstudio.com/public_html)
"""
import paramiko, os, sys, time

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

# ── Single connection with retry ───────────────────────────────────────────────

def make_sftp(retries=4, base_delay=10):
    """Open SSH+SFTP connection with exponential backoff retries."""
    last_exc = None
    for attempt in range(1, retries + 1):
        try:
            c = paramiko.SSHClient()
            c.set_missing_host_key_policy(paramiko.AutoAddPolicy())
            c.connect(
                HOST, port=PORT, username=USER, password=PASSWORD,
                timeout=60,         # socket connect timeout
                banner_timeout=30,  # SSH banner timeout
                auth_timeout=30,    # auth timeout
            )
            sftp = c.open_sftp()
            sftp.get_channel().settimeout(120)  # 2-min per-operation timeout
            if attempt > 1:
                print(f'  Connected on attempt {attempt}.')
            return c, sftp
        except Exception as ex:
            last_exc = ex
            if attempt < retries:
                delay = base_delay * (2 ** (attempt - 1))
                print(f'  Connection attempt {attempt} failed ({ex}). Retrying in {delay}s…')
                time.sleep(delay)
    raise RuntimeError(f'SFTP connection failed after {retries} attempts: {last_exc}')

# ── Directory cache to avoid repeated stat calls ───────────────────────────────

_mkdir_cache = set()

def ensure_dir(sftp, path):
    if path in _mkdir_cache or path == REMOTE_ROOT:
        return
    ensure_dir(sftp, path.rsplit('/', 1)[0])
    try:
        sftp.stat(path)
    except FileNotFoundError:
        try:
            sftp.mkdir(path)
        except Exception:
            pass
    _mkdir_cache.add(path)

# ── Collect files ──────────────────────────────────────────────────────────────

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
                or f == '.htaccess' or f.endswith('.webmanifest')
                or f.endswith('.png') or f.endswith('.jpg') or f.endswith('.svg')
                or f.endswith('.pdf')):
            page_pairs.append((lp, rp))

all_pairs = static_pairs + page_pairs
total     = len(all_pairs)
print(f'Static assets : {len(static_pairs)}')
print(f'HTML/XML pages: {len(page_pairs)}')
print(f'Total         : {total}')
print()

# ── Upload — ONE connection for everything ─────────────────────────────────────

print('Connecting to SFTP…')
c, sftp = make_sftp()
print(f'Connected. Uploading {total} files…\n')

total_ok = total_err = 0

for i in range(0, total, BATCH_SIZE):
    batch_num = i // BATCH_SIZE + 1
    batch     = all_pairs[i:i + BATCH_SIZE]
    ok = err  = 0
    for lp, rp in batch:
        try:
            ensure_dir(sftp, os.path.dirname(rp))
            sftp.put(lp, rp)
            ok += 1
        except Exception as ex:
            print(f'  ERR {rp}: {ex}')
            err += 1
            # If connection dropped mid-upload, reconnect and retry this file
            if 'Socket' in str(type(ex).__name__) or 'EOF' in str(ex) or 'timed out' in str(ex).lower():
                print('  Connection lost — reconnecting…')
                try:
                    sftp.close(); c.close()
                except Exception:
                    pass
                c, sftp = make_sftp()
                try:
                    ensure_dir(sftp, os.path.dirname(rp))
                    sftp.put(lp, rp)
                    ok += 1
                    err -= 1  # recovery succeeded
                except Exception as ex2:
                    print(f'  ERR retry {rp}: {ex2}')
    label = f'Batch {batch_num:02d} ({i+1}-{min(i+BATCH_SIZE, total)}/{total})'
    print(f'  {label}: {ok} ok, {err} err')
    total_ok  += ok
    total_err += err

sftp.close()
c.close()

print()
print(f'DONE - {total_ok} uploaded, {total_err} errors')
if total_err:
    print('Some files failed - re-run to retry (safe to re-upload).')
    sys.exit(1)

# ── Orphan cleanup: remove remote blog dirs not present in this build ──────────
# This permanently prevents stale/deleted blog pages from persisting on the server.

print()
print('Running orphan cleanup for /blog/ ...')

c2, sftp2 = make_sftp()

# Blog dirs present in THIS build (the source of truth)
local_blog_dir = os.path.join(LOCAL_OUT, 'blog')
local_blog_slugs = set()
if os.path.isdir(local_blog_dir):
    for entry in os.listdir(local_blog_dir):
        full = os.path.join(local_blog_dir, entry)
        if os.path.isdir(full) and not entry.startswith('_') and entry != 'category':
            local_blog_slugs.add(entry)

# Blog dirs currently on the remote server
remote_blog_dir = REMOTE_ROOT + '/blog'

def sftp_rmdir_r(sftp, path):
    """Recursively delete a remote directory."""
    try:
        for attr in sftp.listdir_attr(path):
            item = path + '/' + attr.filename
            if attr.st_mode and (attr.st_mode & 0o40000):  # is dir
                sftp_rmdir_r(sftp, item)
            else:
                sftp.remove(item)
        sftp.rmdir(path)
    except Exception as ex:
        print(f'  WARN: could not remove {path}: {ex}')

deleted_dirs = 0
try:
    remote_entries = sftp2.listdir(remote_blog_dir)
    for entry in remote_entries:
        if entry.startswith('_') or entry == 'category' or entry == 'index.html':
            continue
        if entry not in local_blog_slugs:
            remote_path = remote_blog_dir + '/' + entry
            try:
                sftp2.stat(remote_path + '/index.html')  # confirm it's a blog page dir
                sftp_rmdir_r(sftp2, remote_path)
                print(f'  Removed orphan: /blog/{entry}')
                deleted_dirs += 1
            except FileNotFoundError:
                pass  # not a page dir, skip
except Exception as ex:
    print(f'  Orphan cleanup skipped (listdir failed): {ex}')

sftp2.close()
c2.close()

print(f'Orphan cleanup: {deleted_dirs} stale blog page(s) removed.')
print('Deploy complete.')
