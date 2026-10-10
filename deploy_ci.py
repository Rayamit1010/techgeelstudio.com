# -*- coding: utf-8 -*-
"""
CI-compatible SFTP deploy script.
Reads credentials and paths from environment variables — safe for GitHub Actions.
Uses a SINGLE persistent SFTP connection for all uploads (avoids repeated
handshakes that trigger Hostinger rate-limiting / timeouts).

Usage: python deploy_ci.py
Env vars:
  SFTP_HOST, SFTP_PORT, SFTP_USER      (required)
  SFTP_KEY                             private key TEXT — preferred
  SFTP_KEY_PATH                        or a path to one
  SFTP_PASSWORD                        fallback when no key is configured
  LOCAL_OUT   (optional, default: ./frontend/out)
  REMOTE_ROOT (optional, default: /home/u604181275/domains/techgeekstudio.com/public_html)

PREFER THE KEY. Password auth is what trips Hostinger's brute-force detector,
and once it fires it blocks the connecting IP outright — which is what makes
the deploy fail with bare timeouts. Key auth does not feed that counter.
"""
import base64, hashlib, io, os, sys, time

import paramiko

HOST        = os.environ.get('SFTP_HOST', '92.112.189.51')
PORT        = int(os.environ.get('SFTP_PORT', '65002'))
USER        = os.environ.get('SFTP_USER', '')
PASSWORD    = os.environ.get('SFTP_PASSWORD', '')
KEY_TEXT    = os.environ.get('SFTP_KEY', '')
KEY_PATH    = os.environ.get('SFTP_KEY_PATH', '')
KEY_PASS    = os.environ.get('SFTP_KEY_PASSPHRASE') or None
LOCAL_OUT   = os.environ.get('LOCAL_OUT', './frontend/out')
REMOTE_ROOT = os.environ.get('REMOTE_ROOT', '/home/u604181275/domains/techgeekstudio.com/public_html')
BATCH_SIZE  = 25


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



def load_key():
    """Parse SFTP_KEY / SFTP_KEY_PATH into a paramiko key, or return None."""
    if not KEY_TEXT and not KEY_PATH:
        return None
    # Try each type: paramiko has no reliable auto-detect across versions.
    for cls in (paramiko.Ed25519Key, paramiko.RSAKey, paramiko.ECDSAKey):
        try:
            if KEY_TEXT:
                return cls.from_private_key(io.StringIO(KEY_TEXT), password=KEY_PASS)
            return cls.from_private_key_file(KEY_PATH, password=KEY_PASS)
        except Exception:
            continue
    print('ERROR: SFTP key was provided but could not be parsed '
          '(check it is the PRIVATE key, complete, including header/footer lines).')
    sys.exit(1)


PKEY = load_key()

if not USER or (not PKEY and not PASSWORD):
    print('ERROR: SFTP_USER plus either SFTP_KEY/SFTP_KEY_PATH or SFTP_PASSWORD are required.')
    sys.exit(1)

print(f'Auth mode: {"SSH key" if PKEY else "password"}')

if not os.path.isdir(LOCAL_OUT):
    print(f'ERROR: LOCAL_OUT directory not found: {LOCAL_OUT}')
    sys.exit(1)

# ── Single connection with retry ───────────────────────────────────────────────

def make_sftp(retries=8, base_delay=15, max_delay=120):
    """Open SSH+SFTP connection with exponential backoff retries.

    The window is deliberately long (~8 min of backoff). Hostinger's
    brute-force firewall periodically blocks the connecting IP outright, and
    because GitHub runners get a fresh IP each run there is nothing to
    whitelist — the port simply times out. A short window turned that
    transient block into a hard "all jobs have failed", skipping the day's
    publish entirely (run #219: 'SFTP connection failed after 4 attempts:
    timed out'). Riding it out is cheaper than losing the deploy.
    """
    # Announce which auth is in play, once, before the first attempt.
    # When this workflow fails it is almost always the brute-force blocker
    # tripping on PASSWORD auth, and the logs never said which method was
    # used, so every investigation started by guessing. Key auth avoids it.
    if PKEY:
        print('Auth: SSH key (SFTP_KEY) - does not trip the brute-force blocker.')
    else:
        print('Auth: PASSWORD - no SFTP_KEY set.')
        print('      This is what trips the host brute-force blocker.')
        print('      Add the SFTP_KEY secret for the permanent fix.')

    last_exc = None
    for attempt in range(1, retries + 1):
        try:
            c = paramiko.SSHClient()
            c.set_missing_host_key_policy(PinnedHostKeyPolicy())
            kwargs = dict(
                timeout=60,         # socket connect timeout
                banner_timeout=30,  # SSH banner timeout
                auth_timeout=30,    # auth timeout
            )
            if PKEY:
                kwargs.update(pkey=PKEY, look_for_keys=False, allow_agent=False)
            else:
                kwargs.update(password=PASSWORD)
            c.connect(HOST, port=PORT, username=USER, **kwargs)
            sftp = c.open_sftp()
            sftp.get_channel().settimeout(120)  # 2-min per-operation timeout
            if attempt > 1:
                print(f'  Connected on attempt {attempt}.')
            return c, sftp
        except Exception as ex:
            last_exc = ex
            if attempt < retries:
                delay = min(base_delay * (2 ** (attempt - 1)), max_delay)
                print(f'  Connection attempt {attempt}/{retries} failed ({ex}). Retrying in {delay}s…')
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
                        allowed_exts=['.js', '.css', '.json', '.woff2', '.woff', '.ttf',
                                      '.png', '.svg', '.jpg', '.jpeg', '.webp', '.avif', '.gif', '.ico'])

page_pairs = []
for root, dirs, files in os.walk(LOCAL_OUT):
    dirs[:] = [d for d in dirs if d != '_next']
    for f in files:
        lp  = os.path.join(root, f)
        rel = os.path.relpath(lp, LOCAL_OUT).replace('\\', '/')
        rp  = REMOTE_ROOT + '/' + rel
        # Next's static export writes an RSC payload beside every page —
        # __next._tree.txt, __next._full.txt, __next._index.txt,
        # __next._head.txt, index.txt and __next.dashboard*. The client
        # router fetches these to navigate without a full document load.
        #
        # They were excluded: the allowlist admits .txt only for the exact
        # name 'robots.txt', so every one of these was silently never
        # uploaded. On production that left 414 index.html files against
        # only 113 __next._tree.txt — roughly 300 routes 404 their prefetch,
        # so client-side navigation falls back to a full page load site-wide.
        # The dashboard sidebar prefetches all its links, which is how it
        # surfaced: console 404s for /dashboard/testimonials and
        # /dashboard/subscribers.
        # Image formats are listed explicitly below, and anything missing from
        # that list is silently never uploaded: .webp was absent, so the client
        # screenshots on the homepage 404'd while the build looked fine. Add new
        # asset extensions here AND to the _next/static list above.
        is_rsc_payload = f.startswith('__next.') or f == 'index.txt'
        
        if (f.endswith('.html') or f.endswith('.xml') or f in ('robots.txt', 'llms.txt')
                or f == '.htaccess' or f.endswith('.webmanifest')
                or f.endswith('.png') or f.endswith('.jpg') or f.endswith('.jpeg')
                or f.endswith('.svg') or f.endswith('.webp') or f.endswith('.avif')
                or f.endswith('.gif') or f.endswith('.ico')
                or f.endswith('.pdf') or is_rsc_payload
                or (rel.startswith('research/') and f.endswith('.json'))):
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

total_ok = 0
failed   = []   # (local, remote) pairs still not uploaded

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
                    continue
                except Exception as ex2:
                    print(f'  ERR retry {rp}: {ex2}')
            failed.append((lp, rp))
    label = f'Batch {batch_num:02d} ({i+1}-{min(i+BATCH_SIZE, total)}/{total})'
    print(f'  {label}: {ok} ok, {err} err')
    total_ok += ok

# ── Final sweep: one fresh connection for whatever is still missing ────────────
# Previously ANY single failed file exited 1 and failed the whole workflow, even
# though re-uploading is safe and idempotent. Sweep them here instead of making
# a 1-in-400 blip cost the day's publish.
if failed:
    print()
    print(f'Retrying {len(failed)} failed file(s) on a fresh connection…')
    try:
        sftp.close(); c.close()
    except Exception:
        pass
    c, sftp = make_sftp()
    still = []
    for lp, rp in failed:
        try:
            ensure_dir(sftp, os.path.dirname(rp))
            sftp.put(lp, rp)
            total_ok += 1
        except Exception as ex:
            print(f'  ERR final {rp}: {ex}')
            still.append(rp)
    failed = still

sftp.close()
c.close()

print()
print(f'DONE - {total_ok}/{total} uploaded, {len(failed)} still failing')
if failed:
    print('Files that could not be uploaded:')
    for rp in failed[:20]:
        print(f'  {rp}')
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

    # SAFETY GATE — never let a thin build delete the archive.
    # generateStaticParams() falls back to just [{slug:"_placeholder"}] when its
    # API call fails, which would make every real post on the server look like
    # an orphan. Deletion is the one irreversible thing this script does, so it
    # bails out rather than trusting a build that lost most of its posts.
    remote_pages = [e for e in remote_entries
                    if not e.startswith('_') and e not in ('category', 'index.html')]
    unsafe = len(local_blog_slugs) < 10 or len(local_blog_slugs) < len(remote_pages) * 0.5

    if unsafe:
        print(f'  SKIPPED: build has {len(local_blog_slugs)} blog page(s) vs '
              f'{len(remote_pages)} on the server — refusing to mass-delete.')
        remote_entries = []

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
