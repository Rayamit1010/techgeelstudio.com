"""Back up, pause, deploy and verify Laravel; fail on every release error."""
from pathlib import Path
import sys
from scripts.deploy_common import connect

ROOT = Path(__file__).resolve().parent
SKIP_DIRS = {'vendor', 'storage', 'node_modules', '.git', 'tests'}


def backend_files(root):
    for source in sorted(root.rglob('*')):
        relative = source.relative_to(root)
        if any(part in SKIP_DIRS for part in relative.parts):
            continue
        if source.is_file() and not source.is_symlink() and not source.name.startswith('.env') and source.name != 'database.sqlite':
            if relative.parts[:2] == ('bootstrap', 'cache') and source.suffix == '.php':
                continue
            yield source, relative.as_posix()


def deploy(release, source_root=ROOT):
    maintenance = locked = backed_up = uploaded = False
    safe_to_resume = True
    success = False
    release.prepare()
    release.acquire()
    try:
        release.upload(source_root / 'scripts/release_guard.php', release.backup + '/release_guard.php')
        release.artisan('down --retry=60')
        maintenance = True
        release.helper('lock')
        locked = True
        release.helper('backup')
        release.archive('backend-code.tar.gz', release.api, ('./vendor', './storage', './database/database.sqlite'))
        backed_up = True
        print('Private database/code backup complete; customer agents are paused.')
        files = list(backend_files(source_root / 'backend'))
        if not files:
            raise RuntimeError('No backend source files were found')
        for index, (source, relative) in enumerate(files, 1):
            safe_to_resume = False
            uploaded = True
            release.upload(source, release.api + '/' + relative)
            if index % 50 == 0:
                print(f'Uploaded {index}/{len(files)} backend files')
        for command in ['migrate --force', 'config:clear', 'config:cache', 'route:clear', 'route:cache']:
            release.artisan(command)
            print('OK artisan ' + command)
        release.helper('schema')
        safe_to_resume = True
        release.artisan('up')
        maintenance = False
        release.health()
        success = True
    except Exception:
        if uploaded and backed_up:
            safe_to_resume = False
            release.artisan('down --retry=60')
            maintenance = True
            release.restore('backend-code.tar.gz', release.api, ('./.env*', './vendor', './storage', './database/database.sqlite'))
            release.artisan('config:clear')
            release.artisan('route:clear')
            safe_to_resume = True
            print('Previous backend code restored; database backup retained privately.')
        raise
    finally:
        if safe_to_resume:
            if locked:
                release.helper('unlock')
            if maintenance:
                release.artisan('up')
            if success:
                release.write_json(release.backend_marker, {'commit': release.sha, 'schema_verified': True})
            release.unlock_release()
        else:
            print('Recovery did not complete. Maintenance and agent locks retained; inspect the private backup.')
    print(f'BACKEND_RELEASE_OK {release.sha}; backup: {release.backup}')


def main():
    release = connect()
    try:
        deploy(release)
    finally:
        release.close()


if __name__ == '__main__':
    try:
        main()
    except Exception as error:
        print(f'BACKEND_DEPLOY_FAILED: {error}', file=sys.stderr)
        sys.exit(1)
