"""Read-only Hostinger SSH/backend preflight. Never prints credentials or remote errors."""
import base64
import hashlib
import io
import json
import os
import re
import stat
import sys

HOST = '92.112.189.51'
PORT = 65002
USER = 'u604181275'
ROOT = f'/home/{USER}/domains/techgeekstudio.com/public_html'
MARKER = f'/home/{USER}/.tgs-releases/backend-current.json'
PINS = frozenset({
    'SHA256:tkfbr+nemSQUrfdrMyKUmmXacFX4S8bdQhBZaCrc/wI',
    'SHA256:agVN9cCpFPs774lJJhXxbLOSsZ/zSOrwjRntx7nIJ/E',
    'SHA256:hGLPp+9STUdzLVZbck/dQCxxSmgVNZqycUVt0OfrNno',
})


def fingerprint(key):
    return 'SHA256:' + base64.b64encode(hashlib.sha256(key.asbytes()).digest()).decode().rstrip('=')


def parse_key(value, passphrase=None):
    import paramiko
    # Secure UI paste can use CRLF; do not guess passwords or public keys.
    value = value.replace('\r\n', '\n').strip() + '\n'
    if value.lstrip().startswith(('ssh-', 'ecdsa-')):
        raise ValueError('public_key_supplied_instead_of_private_key')
    if not re.match(r'^-----BEGIN (?:OPENSSH |RSA |EC |ENCRYPTED )?PRIVATE KEY-----', value):
        raise ValueError('private_key_header_missing')
    if '\\n' in value and '\n' not in value.rstrip('\n'):
        value = value.replace('\\n', '\n')
    needs_passphrase = False
    for cls in (paramiko.Ed25519Key, paramiko.RSAKey, paramiko.ECDSAKey):
        try:
            return cls.from_private_key(io.StringIO(value), password=passphrase or None)
        except paramiko.PasswordRequiredException:
            needs_passphrase = True
        except (ValueError, paramiko.SSHException):
            continue
    if needs_passphrase:
        raise ValueError('private_key_passphrase_required')
    raise ValueError('private_key_invalid_or_passphrase_required')


def validate_target(env):
    if (env.get('SFTP_HOST') != HOST or env.get('SFTP_USER') != USER
            or env.get('SFTP_PORT') != str(PORT)):
        raise ValueError('unexpected_ssh_target')
    sha = env.get('REVIEWED_COMMIT', '')
    if not re.fullmatch('[a-f0-9]{40}', sha):
        raise ValueError('invalid_reviewed_commit')
    return sha


def inspect(sftp, sha):
    files = {}
    for name in ('artisan', 'vendor/autoload.php', 'composer.lock'):
        try:
            files[name] = stat.S_ISREG(sftp.lstat(ROOT + '/api/' + name).st_mode)
        except OSError:
            files[name] = False
    marker = {}
    try:
        with sftp.open(MARKER, 'rb') as stream:
            body = stream.read(4097)
        if len(body) <= 4096:
            value = json.loads(body)
            if isinstance(value, dict):
                marker = value
    except (OSError, ValueError, UnicodeError):
        pass
    commit = marker.get('commit')
    valid_commit = isinstance(commit, str) and re.fullmatch('[a-f0-9]{40}', commit) is not None
    schema = marker.get('schema_verified') is True
    matches = valid_commit and commit == sha
    return {
        'read_only': True, 'ssh_authenticated': True, 'host_key_verified': True,
        'backend_files': files, 'backend_commit': commit if valid_commit else None,
        'schema_marker_verified': schema, 'backend_matches_reviewed_commit': matches,
        'frontend_publish_preconditions_met': all(files.values()) and schema and matches,
        'scope': 'SSH_and_release_marker_only_not_live_database_certification',
    }


def check(env):
    import paramiko
    sha = validate_target(env)
    key = parse_key(env.get('SFTP_KEY', ''), env.get('SFTP_KEY_PASSPHRASE'))

    class PinnedHost(paramiko.MissingHostKeyPolicy):
        def missing_host_key(self, client, hostname, server_key):
            if fingerprint(server_key) not in PINS:
                raise paramiko.SSHException('host_identity_mismatch')

    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(PinnedHost())
    try:
        client.connect(HOST, port=PORT, username=USER, pkey=key,
                       look_for_keys=False, allow_agent=False,
                       timeout=20, banner_timeout=20, auth_timeout=20)
        sftp = client.open_sftp()
        try:
            sftp.get_channel().settimeout(20)
            return inspect(sftp, sha)
        finally:
            sftp.close()
    finally:
        client.close()


def main():
    try:
        result = check(os.environ)
    except Exception as error:
        # No exception message, traceback, credential or remote command output.
        import paramiko
        if isinstance(error, paramiko.AuthenticationException):
            reason = 'ssh_authentication_rejected'
        elif isinstance(error, ValueError):
            reason = str(error) if str(error) in {
                'private_key_invalid_or_passphrase_required', 'private_key_passphrase_required',
                'private_key_header_missing', 'public_key_supplied_instead_of_private_key', 'unexpected_ssh_target',
                'invalid_reviewed_commit'} else 'invalid_configuration'
        else:
            reason = 'ssh_connection_or_host_identity_failed'
        print(json.dumps({'read_only': True, 'connection_verified': False, 'reason': reason}))
        return 1
    print(json.dumps(result, sort_keys=True))
    return 0 if result['frontend_publish_preconditions_met'] else 2


if __name__ == '__main__':
    sys.exit(main())
