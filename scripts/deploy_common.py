"""Checked SSH operations for the existing Hostinger production site."""
import io
import hashlib
import errno
import json
import os
from pathlib import Path
import re
import shlex
import subprocess
import time


def quote(value):
    return shlex.quote(str(value))


def revision():
    sha = subprocess.check_output(['git', 'rev-parse', 'HEAD'], text=True).strip()
    if not re.fullmatch(r'[a-f0-9]{40}', sha):
        raise RuntimeError('Invalid checked-out release revision')
    return sha


class Release:
    def __init__(self, client, sftp, user, sha, run_id):
        if not re.fullmatch(r'[a-zA-Z0-9_-]+', user):
            raise RuntimeError('Invalid SFTP_USER')
        if not re.fullmatch(r'[a-f0-9]{40}', sha):
            raise RuntimeError('Invalid release SHA')
        if not re.fullmatch(r'[a-zA-Z0-9_-]+', run_id):
            raise RuntimeError('Invalid release run identifier')
        self.client, self.sftp, self.sha = client, sftp, sha
        self.root = f'/home/{user}/domains/techgeekstudio.com/public_html'
        self.api = self.root + '/api'
        self.releases = f'/home/{user}/.tgs-releases'
        self.backup = f'{self.releases}/{sha[:12]}-{run_id}'
        self.backend_marker = f'{self.releases}/backend-current.json'
        self.release_lock = self.releases + '/active-release.lock'
        self.php = '/opt/alt/php84/usr/bin/php'
        self.directories = set()

    def run(self, command):
        _, stdout, stderr = self.client.exec_command(command, timeout=600)
        output = stdout.read().decode('utf-8', errors='replace')
        error = stderr.read().decode('utf-8', errors='replace')
        code = stdout.channel.recv_exit_status()
        if code:
            raise RuntimeError(f'Remote command exited {code}: {(output + error)[-2000:]}')
        return output

    def prepare(self):
        print('Release stage: preparing private backup directory', flush=True)
        self.run(f'umask 077 && mkdir -p {quote(self.backup)} && chmod 700 {quote(self.releases)} {quote(self.backup)}')

    def acquire(self):
        """Acquire exactly once; never remove a lock owned by another release.

        Some SFTP servers return a generic "Failure" rather than EEXIST.
        The previous owner can remove the lock between mkdir and stat.
        Reattempt that narrowly identified race, with a finite bound.
        """
        deadline = time.monotonic() + 600
        missing_retries = 0
        print('Release stage: acquiring shared production lock', flush=True)
        while True:
            if time.monotonic() >= deadline:
                raise RuntimeError('Another production release is active; refusing overlapping uploads')
            try:
                self.sftp.mkdir(self.release_lock)
            except OSError as error:
                if error.errno not in (None, errno.EEXIST):
                    raise RuntimeError('Shared release lock mkdir failed') from error
                try:
                    self.sftp.stat(self.release_lock)
                except FileNotFoundError:
                    # Either an owner just released the directory, or the
                    # server refused mkdir without an informative errno.
                    # A bounded retry distinguishes a transient race from a
                    # persistent permission/storage failure.
                    missing_retries += 1
                    if missing_retries > 3:
                        raise RuntimeError('Shared release lock could not be created after bounded retry') from error
                    time.sleep(missing_retries)
                    continue
                except OSError as stat_error:
                    raise RuntimeError('Shared release lock state could not be verified') from stat_error
                missing_retries = 0
                # A rollback failure deliberately retains this lock. Never
                # assume an old timestamp authorizes clearing it.
                time.sleep(5)
                continue

            # mkdir succeeded: we own the directory. Failure to establish
            # the owner record is ambiguous; retain the lock and stop.
            try:
                with self.sftp.open(self.release_lock + '/owner', 'w') as stream:
                    stream.write(self.backup)
            except OSError as error:
                raise RuntimeError('Shared release lock owner write failed; inspect retained lock') from error
            print('Release stage: shared production lock acquired', flush=True)
            return

    def unlock_release(self):
        with self.sftp.open(self.release_lock + '/owner', 'r') as stream:
            owner = stream.read()
        if isinstance(owner, bytes):
            owner = owner.decode()
        if owner != self.backup:
            raise RuntimeError('Production release lock ownership changed; refusing to clear it')
        self.sftp.remove(self.release_lock + '/owner')
        self.sftp.rmdir(self.release_lock)

    def mkdir(self, path):
        if path in self.directories or path == '/':
            return
        self.mkdir(str(Path(path).parent))
        try:
            self.sftp.stat(path)
        except FileNotFoundError:
            self.sftp.mkdir(path)
        self.directories.add(path)

    def upload(self, source, destination):
        self.mkdir(str(Path(destination).parent))
        temporary = self.backup + '/staging/' + hashlib.sha256(destination.encode()).hexdigest()
        self.mkdir(str(Path(temporary).parent))
        self.sftp.put(str(source), temporary, confirm=True)
        if self.sftp.stat(temporary).st_size != Path(source).stat().st_size:
            raise RuntimeError(f'Incomplete upload: {destination}')
        self.sftp.posix_rename(temporary, destination)

    def frontend_checksums(self, relatives):
        """Hash candidate public files only, never the API tree or symlink targets."""
        if len(relatives) > 128 or any(not re.fullmatch(
            r"[A-Za-z0-9_.@%+/-]{1,240}", path
        ) or any(part in ('', '.', '..') for part in path.split('/'))
            or path.split('/')[0] in ('api', '.well-known')
            for path in relatives):
            raise ValueError('Invalid frontend checksum candidate')
        if not relatives:
            return {}
        # Never follow a symlink outside or within the release root. Missing,
        # unreadable or redirected files produce no trusted hash and are not skipped.
        runner = """
set -eu
cd -- "$1"
shift
root=$(pwd -P)
for rel do
    target=$(realpath -e -- "$rel" 2>/dev/null) || continue
    [ "$target" = "$root/$rel" ] && [ -f "$rel" ] && [ ! -L "$rel" ] || continue
    result=$(sha256sum -- "$rel") || exit 1
    printf '%s\n' "$result"
done
"""
        command = 'timeout 25s sh -c ' + quote(runner) + ' tgs-checksums ' + quote(self.root)
        command += ' ' + ' '.join(quote(path) for path in relatives)
        hashes = {}
        for line in self.run(command).splitlines():
            digest, separator, path = line.partition('  ')
            if not separator or not re.fullmatch(r'[a-f0-9]{64}', digest) or path not in relatives or path in hashes:
                raise RuntimeError('Unexpected frontend checksum output')
            hashes[path] = digest
        return hashes

    def write_json(self, path, data):
        self.mkdir(str(Path(path).parent))
        temporary = self.backup + '/staging/' + hashlib.sha256(path.encode()).hexdigest()
        self.mkdir(str(Path(temporary).parent))
        with self.sftp.open(temporary, 'w') as stream:
            stream.write(json.dumps(data))
        self.sftp.posix_rename(temporary, path)

    def artisan(self, arguments):
        return self.run(f'cd {quote(self.api)} && {quote(self.php)} artisan {arguments}')

    def helper(self, mode):
        return self.run(f'{quote(self.php)} {quote(self.backup + "/release_guard.php")} '
                        f'{quote(self.api)} {quote(self.backup)} {quote(mode)}')

    def archive(self, name, source, exclusions=()):
        flags = ' '.join('--exclude=' + quote(x) for x in exclusions)
        self.run(f'tar {flags} -czf {quote(self.backup + "/" + name)} -C {quote(source)} .')

    def restore(self, name, destination, exclusions=()):
        flags = ' '.join('--exclude=' + quote(x) for x in exclusions)
        self.run(f'tar {flags} -xzf {quote(self.backup + "/" + name)} -C {quote(destination)}')

    def verify_backend_marker(self):
        with self.sftp.open(self.backend_marker, 'r') as stream:
            marker = json.loads(stream.read())
        if marker.get('commit') != self.sha or marker.get('schema_verified') is not True:
            raise RuntimeError('Matching backend/schema has not completed; refusing frontend upload')

    def health(self, path='/api/health'):
        self.run('curl --fail --silent --show-error --max-time 45 --output /dev/null '
                 + quote('https://techgeekstudio.com' + path))

    def close(self):
        self.sftp.close()
        self.client.close()


DEFAULT_HOST_KEY_FINGERPRINTS = 'SHA256:tkfbr+nemSQUrfdrMyKUmmXacFX4S8bdQhBZaCrc/wI,SHA256:agVN9cCpFPs774lJJhXxbLOSsZ/zSOrwjRntx7nIJ/E,SHA256:hGLPp+9STUdzLVZbck/dQCxxSmgVNZqycUVt0OfrNno'


def verify_host_key(server_key, configured=None):
    """Fail closed on unknown keys, including when an override is empty."""
    import base64
    expected = {value.strip() for value in (
        configured if configured is not None else
        os.environ.get('SFTP_HOST_KEY_SHA256', DEFAULT_HOST_KEY_FINGERPRINTS)
    ).split(',') if value.strip()}
    fingerprint = 'SHA256:' + base64.b64encode(
        hashlib.sha256(server_key.asbytes()).digest()
    ).decode('ascii').rstrip('=')
    if fingerprint not in expected:
        raise ValueError('Hostinger SSH host key did not match a pinned fingerprint')


def connect():
    import paramiko

    class PinnedHostKeyPolicy(paramiko.MissingHostKeyPolicy):
        def missing_host_key(self, client, hostname, server_key):
            verify_host_key(server_key)
            client.get_host_keys().add(hostname, server_key.get_name(), server_key)

    user = os.environ.get('SFTP_USER', '')
    if not user:
        raise RuntimeError('SFTP_USER is required')
    key_text, key_path = os.environ.get('SFTP_KEY', ''), os.environ.get('SFTP_KEY_PATH', '')
    key = None
    if key_text or key_path:
        for cls in (paramiko.Ed25519Key, paramiko.RSAKey, paramiko.ECDSAKey):
            try:
                key = (cls.from_private_key(io.StringIO(key_text)) if key_text
                       else cls.from_private_key_file(key_path))
                break
            except (ValueError, paramiko.SSHException):
                continue
        if key is None:
            raise RuntimeError('Provided SSH key could not be parsed; refusing password fallback')
    password = os.environ.get('SFTP_PASSWORD', '')
    if key is None and not password:
        raise RuntimeError('SFTP_KEY or SFTP_PASSWORD is required')
    last_error = None
    for attempt in range(3):
        client = paramiko.SSHClient()
        # Only explicitly pinned keys are trusted; system known_hosts cannot bypass pins.
        client.set_missing_host_key_policy(PinnedHostKeyPolicy())
        try:
            client.connect(os.environ.get('SFTP_HOST', '92.112.189.51'),
                           port=int(os.environ.get('SFTP_PORT') or '65002'), username=user,
                           pkey=key, password=password if key is None else None,
                           look_for_keys=False, allow_agent=False,
                           timeout=45, banner_timeout=30, auth_timeout=30)
            sftp = client.open_sftp()
            sftp.get_channel().settimeout(120)
            run_id = os.environ.get('GITHUB_RUN_ID', time.strftime('%Y%m%dT%H%M%S'))
            run_id += '-' + os.environ.get('GITHUB_RUN_ATTEMPT', '1')
            print('SSH authentication: ' + ('key' if key else 'password'))
            return Release(client, sftp, user, revision(), run_id)
        except ValueError:
            client.close()
            raise
        except paramiko.AuthenticationException:
            client.close()
            raise RuntimeError('SSH authentication rejected; refusing repeated login attempts') from None
        except (OSError, paramiko.SSHException) as error:
            client.close()
            last_error = error
            if attempt < 2:
                time.sleep(10 * (attempt + 1))
    raise RuntimeError(f'SSH connection unavailable after three attempts: {last_error}')
