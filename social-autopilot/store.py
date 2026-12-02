"""Atomic history storage and a shared publishing lock over SFTP.

Only ENOENT means missing history. Permission/connection errors must stop the
publisher rather than bypass duplicate protection. Cron uses the same lock
directory locally. Locks require manual reconciliation after an unclean exit.
"""
import errno
import os
import sys
import uuid


def ensure_dir(sftp, directory):
    try:
        sftp.stat(directory)
    except OSError as error:
        if error.errno != errno.ENOENT:
            raise
        sftp.mkdir(directory)


def operate(sftp, action, remote, data=b""):
    if action == "get":
        try:
            with sftp.open(remote, "r") as stream:
                return stream.read().decode("utf-8")
        except OSError as error:
            if error.errno != errno.ENOENT:
                raise
            return "[]"  # distinguish absent history from an empty/corrupt file
    if action == "put":
        ensure_dir(sftp, remote.rsplit("/", 1)[0])
        temporary = remote + "." + uuid.uuid4().hex + ".tmp"
        try:
            with sftp.open(temporary, "w") as stream:
                stream.write(data)
            # Atomic replacement or a safe failure; never truncate live history.
            sftp.posix_rename(temporary, remote)
        finally:
            try:
                sftp.remove(temporary)
            except OSError:
                pass
        return ""
    if action == "lock":
        ensure_dir(sftp, remote.rsplit("/", 1)[0])
        sftp.mkdir(remote, mode=0o700)  # atomic, including against local cron
        with sftp.open(remote + "/owner", "w") as stream:
            stream.write(data)
        return ""
    if action == "unlock":
        with sftp.open(remote + "/owner", "r") as stream:
            if stream.read() != data:
                raise ValueError("Publishing lock ownership changed")
        sftp.remove(remote + "/owner")
        sftp.rmdir(remote)
        return ""
    raise ValueError("Unknown storage action")


def main():
    import paramiko

    action, name = sys.argv[1:3]
    if name not in ("history.json", ".publisher-lock"):
        raise ValueError("Unexpected storage name")
    directory = os.environ.get("REMOTE_SOCIAL_DIR") or "domains/techgeekstudio.com/public_html/social"
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    try:
        client.connect(os.environ["SFTP_HOST"], port=int(os.environ.get("SFTP_PORT") or "65002"),
                       username=os.environ["SFTP_USER"], password=os.environ["SFTP_PASS"], timeout=30)
        sftp = client.open_sftp()
        try:
            data = b"" if action == "get" else sys.stdin.buffer.read()
            sys.stdout.write(operate(sftp, action, directory.rstrip("/") + "/" + name, data))
        finally:
            sftp.close()
    finally:
        client.close()


if __name__ == "__main__":
    main()

