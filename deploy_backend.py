"""Deploy the Laravel backend; never report success after a partial failure.

Production credentials and environment files remain on the server.
Importing this module performs no network or deployment operations.
"""
import io
import os
import posixpath
import shlex
import sys

REPO_ROOT = os.path.dirname(os.path.abspath(__file__))
DEFAULT_KEY = os.path.join(REPO_ROOT, ".deploy-key", "gh-deploy-key")
CRED_FILE = os.path.join(REPO_ROOT, ".deploy-credentials")
PHP_CLI = "/opt/alt/php84/usr/bin/php"
SKIP_DIRS = {"vendor", "storage", "node_modules", ".git", ".env", "__pycache__"}
SKIP_FILES = {"database.sqlite", "junit.xml"}
ARTISAN_STEPS = (
    "config:clear",
    "migrate --force",
    "config:cache",
    "route:clear",
    "route:cache",
)


def _is_skipped(name):
    return name in SKIP_FILES or name == ".env" or name.startswith(".env.")


def _password():
    password = os.environ.get("SFTP_PASSWORD") or os.environ.get("DEPLOY_PASS")
    if password:
        return password
    if os.path.isfile(CRED_FILE):
        with open(CRED_FILE, encoding="utf-8") as handle:
            for line in handle:
                if line.strip().startswith("SFTP_PASSWORD="):
                    return line.strip().split("=", 1)[1].strip().strip('"').strip("'")
    return None


def _load_key(paramiko):
    """Use the workflow's inline secret without writing it to disk."""
    inline = os.environ.get("SFTP_KEY", "").strip()
    key_path = os.environ.get("SFTP_KEY_PATH") or DEFAULT_KEY
    if not inline and not os.path.isfile(key_path):
        return None
    for key_type in (paramiko.Ed25519Key, paramiko.RSAKey, paramiko.ECDSAKey):
        try:
            if inline:
                return key_type.from_private_key(io.StringIO(inline))
            return key_type.from_private_key_file(key_path)
        except (paramiko.SSHException, ValueError):
            continue
    # An explicitly configured invalid key must not silently downgrade to password.
    raise RuntimeError("Configured SFTP key is invalid or encrypted; check the deployment secret.")


def _connect():
    import paramiko

    host = os.environ.get("SFTP_HOST") or "92.112.189.51"
    port = int(os.environ.get("SFTP_PORT") or "65002")
    user = os.environ.get("SFTP_USER") or "u604181275"
    if not 1 <= port <= 65535:
        raise ValueError("SFTP_PORT must be between 1 and 65535.")
    # USER is also part of the fixed deployment path.
    if not user or any(c not in "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-" for c in user):
        raise ValueError("Invalid deployment username.")
    pkey = _load_key(paramiko)
    password = None if pkey is not None else _password()
    if pkey is None and not password:
        raise RuntimeError("No deployment credential. Configure SFTP_KEY or SFTP_PASSWORD.")
    client = paramiko.SSHClient()
    try:
        client.load_system_host_keys()
        # Preserve existing onboarding behavior. Pin the host with the optional
        # known-hosts file before live deployment; never manufacture its fingerprint.
        known_hosts = os.environ.get("SFTP_KNOWN_HOSTS_PATH")
        if known_hosts:
            client.load_host_keys(known_hosts)
            client.set_missing_host_key_policy(paramiko.RejectPolicy())
        else:
            client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        client.connect(
            host, port=port, username=user, pkey=pkey, password=password,
            timeout=30, banner_timeout=30, auth_timeout=30,
            look_for_keys=False, allow_agent=False,
        )
        print("Authenticated with SSH key." if pkey is not None else "Authenticated with password.")
        return client, f"/home/{user}/domains/techgeekstudio.com/public_html/api"
    except Exception:
        client.close()
        raise


def sftp_mkdir_p(sftp, remote_path):
    """Only ignore an existing directory, never a permissions/transport error."""
    paths = []
    current = remote_path
    while current and current != "/":
        paths.insert(0, current)
        current = posixpath.dirname(current)
    for path in paths:
        try:
            sftp.stat(path)
        except FileNotFoundError:
            sftp.mkdir(path)


def upload_backend(sftp, local_backend, remote_backend):
    if not os.path.isdir(local_backend) or not os.path.isfile(os.path.join(local_backend, "artisan")):
        raise RuntimeError("LOCAL_BACKEND must contain the Laravel application and artisan.")
    total = 0
    for root, dirs, files in os.walk(local_backend):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS and not d.startswith(".env")]
        rel = os.path.relpath(root, local_backend).replace(os.sep, "/")
        # Never publish local compiled Laravel configuration/routes/services.
        if rel == "bootstrap/cache":
            dirs[:] = []
            continue
        remote_dir = remote_backend if rel == "." else posixpath.join(remote_backend, rel)
        sftp_mkdir_p(sftp, remote_dir)
        for name in files:
            if _is_skipped(name):
                continue
            local_path = os.path.join(root, name)
            if os.path.islink(local_path):
                raise RuntimeError("Refusing to upload a symlink from the backend source.")
            # Any failed upload aborts; do not run migrations on a partial tree.
            sftp.put(local_path, posixpath.join(remote_dir, name))
            total += 1
    if total == 0:
        raise RuntimeError("No backend files uploaded.")
    return total


def run(client, command):
    # Merge stderr remotely so a full stderr buffer cannot deadlock stdout.read().
    stdin, stdout, stderr = client.exec_command(command + " 2>&1", timeout=120)
    stdin.close()
    output = stdout.read().decode("utf-8", errors="replace").strip()
    status = stdout.channel.recv_exit_status()
    return status, output


def refresh_backend(client, remote_backend):
    for command in ARTISAN_STEPS:
        status, output = run(
            client, f"cd {shlex.quote(remote_backend)} && {shlex.quote(PHP_CLI)} artisan {command}"
        )
        if status != 0:
            # Avoid logging arbitrary application/SQL output that may contain secrets.
            raise RuntimeError(f"artisan {command} failed (exit {status}); inspect restricted server logs.")
        print(f"OK artisan {command}")


def verify_health(client):
    status, output = run(
        client,
        "curl --fail --silent --show-error --max-time 45 https://techgeekstudio.com/api/health",
    )
    if status != 0:
        raise RuntimeError(f"API health request failed (exit {status}).")
    # Require a health JSON object; a 200 HTML error/placeholder is not success.
    import json
    try:
        health = json.loads(output)
    except (ValueError, TypeError):
        raise RuntimeError("API health response is not valid JSON.") from None
    if not isinstance(health, dict) or health.get("status") != "ok":
        raise RuntimeError("API health response did not report status=ok.")
    print("API health verified.")


def main():
    client = sftp = None
    try:
        local_backend = os.environ.get("LOCAL_BACKEND") or os.path.join(REPO_ROOT, "backend")
        if not os.path.isfile(os.path.join(local_backend, "artisan")):
            raise RuntimeError("LOCAL_BACKEND must contain artisan; refusing to connect.")
        client, remote_backend = _connect()
        sftp = client.open_sftp()
        count = upload_backend(sftp, local_backend, remote_backend)
        print(f"Uploaded {count} backend files.")
        refresh_backend(client, remote_backend)
        verify_health(client)
        print("Backend deployment completed and health verified.")
        return 0
    except Exception as error:
        # Library errors can contain remote details; only print our bounded messages.
        detail = str(error) if isinstance(error, (RuntimeError, ValueError)) else type(error).__name__
        print(f"ERROR: deployment failed: {detail}", file=sys.stderr)
        return 1
    finally:
        for resource in (sftp, client):
            if resource is not None:
                try:
                    resource.close()
                except Exception:
                    pass


if __name__ == "__main__":
    sys.exit(main())
