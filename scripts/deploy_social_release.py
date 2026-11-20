"""Stage, verify, back up and activate the approved social runner only.

Uses the existing pinned SSH connection and secrets. No website/database
release, account configuration or credential changes. A demo is opt-in.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shlex
import stat
import subprocess
import tarfile
import tempfile
import uuid

ROOT = Path(__file__).resolve().parents[1]
NODE_DIR = "/opt/alt/alt-nodejs22/root/usr/bin"
ACCOUNT = "/home/u604181275"
SKIP = {"node_modules", ".git", "__pycache__", "tests", "examples"}


def source_files(root):
    for source in sorted(root.rglob("*")):
        relative = source.relative_to(root)
        if any(part in SKIP or part.startswith(".env") for part in relative.parts):
            continue
        if source.is_file() and not source.is_symlink() and source.name not in {"cron.log", "history.json"} and not source.name.endswith((".tmp", ".bak")):
            yield source, relative.as_posix()


def archive_source(source_root, archive):
    files = list(source_files(source_root))
    if not {"index.js", "history.js", "demo.js", "package-lock.json", "run-on-server.sh"}.issubset({relative for _, relative in files}):
        raise RuntimeError("Social source is incomplete")
    with tarfile.open(archive, "w:gz") as handle:
        for source, relative in files:
            handle.add(source, arcname=relative, recursive=False)
    return {relative: hashlib.sha256(source.read_bytes()).hexdigest() for source, relative in files}


class SocialRelease:
    def __init__(self, client, sftp, revision, run_id):
        if not re.fullmatch(r"[a-f0-9]{40}", revision) or not re.fullmatch(r"[A-Za-z0-9-]+", run_id):
            raise ValueError("Invalid release identifier")
        self.client, self.sftp, self.revision = client, sftp, revision
        self.home, self.live = ACCOUNT, ACCOUNT + "/social-autopilot"
        self.directory = ACCOUNT + "/.tgs-social-releases/" + revision[:12] + "-" + run_id
        self.stage, self.backup = self.directory + "/app", self.directory + "/previous"
        self.lock = None
        self.owner = uuid.uuid4().hex

    def run(self, command, label):
        _, stdout, stderr = self.client.exec_command(command, timeout=900)
        output = stdout.read().decode("utf-8", "replace")
        stderr.read()  # commands may include provider logs; never echo them
        code = stdout.channel.recv_exit_status()
        if code:
            raise RuntimeError(label + " failed (exit " + str(code) + ")")
        return output

    def runtime_command(self, command, app=None):
        q = shlex.quote
        return ("set -eu; set -a; . " + q(ACCOUNT + "/.techgeekstudio-social.env") + "; set +a; "
                + "export LOCAL_SOCIAL_DIR=\"${LOCAL_SOCIAL_DIR:-$HOME/domains/techgeekstudio.com/public_html/social}\"; "
                + "export PUBLIC_SOCIAL_BASE=\"${PUBLIC_SOCIAL_BASE:-https://techgeekstudio.com/social}\"; "
                + "export FACEBOOK_REELS_ENABLED=\"${FACEBOOK_REELS_ENABLED:-1}\"; "
                + "cd " + q(app or self.live) + "; " + command)

    def inspect(self):
        q = shlex.quote
        metadata = self.run(self.runtime_command(q(NODE_DIR + "/node") + " -e " + q(
            "console.log(JSON.stringify({storage:process.env.LOCAL_SOCIAL_DIR,platforms:require('./platform-adapters').configuredPlatforms(),facebookReelsEnabled:process.env.FACEBOOK_REELS_ENABLED==='1',node:process.version}))"), app=self.stage), "Runtime inspection")
        info = json.loads(metadata)
        directory = info["storage"]
        if not directory.startswith(ACCOUNT + "/") or "/../" in directory or directory.endswith("/.."):
            raise RuntimeError("Unexpected social journal directory")
        self.lock = directory.rstrip("/") + "/.publisher-lock"
        return info

    def release(self):
        with self.sftp.open(self.lock + "/owner", "r") as stream:
            owner = stream.read()
        if isinstance(owner, bytes):
            owner = owner.decode()
        if owner != self.owner:
            raise RuntimeError("Publishing lock ownership changed")
        self.sftp.remove(self.lock + "/owner")
        self.sftp.rmdir(self.lock)

    def deploy(self, archive, manifest):
        q = shlex.quote
        self.run("umask 077; mkdir -p " + q(self.stage) + "; chmod 700 " + q(ACCOUNT + "/.tgs-social-releases") + " " + q(self.directory), "Private staging")
        remote_archive = self.directory + "/source.tar.gz"
        self.sftp.put(str(archive), remote_archive, confirm=True)
        digest = hashlib.sha256()
        with self.sftp.open(remote_archive, "rb") as stream:
            while chunk := stream.read(1024 * 1024):
                digest.update(chunk)
        if digest.hexdigest() != hashlib.sha256(Path(archive).read_bytes()).hexdigest():
            raise RuntimeError("Uploaded source archive failed verification")
        self.run("tar -xzf " + q(remote_archive) + " -C " + q(self.stage), "Source extraction")
        for relative, expected in manifest.items():
            with self.sftp.open(self.stage + "/" + relative, "rb") as stream:
                if hashlib.sha256(stream.read()).hexdigest() != expected:
                    raise RuntimeError("Staged source hash mismatch")
        self.run("cd " + q(self.stage) + "; PATH=" + q(NODE_DIR) + ":$PATH " + q(NODE_DIR + "/npm") + " ci --omit=dev --no-audit --no-fund > " + q(self.directory + "/install.log") + " 2>&1", "Dependency installation")
        self.run("cd " + q(self.stage) + "; " + q(NODE_DIR + "/node") + " health.js > " + q(self.directory + "/health.json"), "Staged runtime health")
        self.sftp.chmod(self.stage + "/run-on-server.sh", 0o700)
        info = self.inspect()
        if not stat.S_ISDIR(self.sftp.lstat(self.live).st_mode):
            raise RuntimeError("Existing social runner is not a regular directory")
        locked = moved = activated = False
        safe_release = True
        try:
            # mkdir errors leave the existing publisher untouched.
            self.sftp.mkdir(self.lock, mode=0o700)
            with self.sftp.open(self.lock + "/owner", "w") as stream:
                stream.write(self.owner)
            locked = True
            self.run("if pgrep -u \"$(id -u)\" -f '[n]ode .*index[.]js' >/dev/null; then exit 75; fi", "Publisher drain check")
            self.sftp.rename(self.live, self.backup)
            moved = True
            self.sftp.rename(self.stage, self.live)
            activated = True
            health = json.loads(self.run(self.runtime_command(q(NODE_DIR + "/node") + " health.js"), "Live runtime health"))
            if health.get("ok") is not True:
                raise RuntimeError("Live runtime health is not ready")
            with self.sftp.open(self.live + "/release.json", "w") as stream:
                stream.write(json.dumps({"commit": self.revision, "sourceHashes": manifest}))
            return {"commit": self.revision, "health": health, "runtime": info, "backup": self.backup}
        except Exception:
            safe_release = False
            if activated:
                self.sftp.rename(self.live, self.directory + "/failed")
            if moved:
                self.sftp.rename(self.backup, self.live)
            safe_release = True
            raise
        finally:
            if locked and safe_release:
                self.release()


def main():
    from hostinger_security_quarantine import connect
    parser = argparse.ArgumentParser()
    parser.add_argument("--demo-id")
    parser.add_argument("--demo-date")
    args = parser.parse_args()
    if args.demo_id and (not re.fullmatch(r"[a-z0-9-]{1,60}", args.demo_id) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", args.demo_date or "")):
        raise ValueError("Invalid demo request")
    revision = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
    os.environ["SFTP_PORT"] = os.environ.get("SFTP_PORT") or "65002"
    client, sftp = connect(retries=3)
    report = {}
    try:
        release = SocialRelease(client, sftp, revision, os.environ.get("GITHUB_RUN_ID", "manual") + "-" + os.environ.get("GITHUB_RUN_ATTEMPT", "1"))
        with tempfile.TemporaryDirectory() as temporary:
            archive = Path(temporary) / "social.tar.gz"
            manifest = archive_source(ROOT / "social-autopilot", archive)
            report = release.deploy(archive, manifest)
        Path("social-release-report.json").write_text(json.dumps(report, indent=2))
        print("SOCIAL_RELEASE_OK " + revision)
        print(json.dumps({"configuredPlatforms": report["runtime"]["platforms"], "facebookReelsEnabled": report["runtime"]["facebookReelsEnabled"], "runtimeHealthy": report["health"]["ok"], "node": report["runtime"]["node"]}))
        if args.demo_id:
            remote_output = release.directory + "/demo-result.json"
            command = " ".join(["SOCIAL_DEMO_APPROVED=1", "SOCIAL_DEMO_ID=" + shlex.quote(args.demo_id), "SOCIAL_DEMO_DATE=" + shlex.quote(args.demo_date), "SOCIAL_DEMO_OUTPUT=" + shlex.quote(remote_output), shlex.quote(NODE_DIR + "/node"), "demo.js"])
            try:
                release.run(release.runtime_command(command) + " > " + shlex.quote(release.directory + "/demo.log") + " 2>&1", "Authorized demo publication")
            finally:
                try:
                    sftp.get(remote_output, "social-demo-result.json")
                    print(Path("social-demo-result.json").read_text())
                except FileNotFoundError:
                    print("No confirmed demo result is available; reconcile before retry")
    finally:
        sftp.close()
        client.close()


if __name__ == "__main__":
    main()

