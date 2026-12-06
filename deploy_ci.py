"""Publish a verified static export after its matching backend release."""
from pathlib import Path
import hashlib
import re
import os
import sys
from scripts.deploy_common import connect

ROOT = Path(__file__).resolve().parent
BUYER_PATHS = ('/us/', '/industries/property-management/', '/industries/property-maintenance/', '/contact/')
BUYER_FILES = tuple(path.strip('/') + '/index.html' for path in BUYER_PATHS)


def publish_order(relative):
    # Upload assets and important destinations before publishing pages and
    # indexes that announce or link to them.
    if relative.startswith('_next/static/'):
        return (0, relative)
    if any(relative.startswith(path.strip('/') + '/') for path in BUYER_PATHS):
        return (1, relative)
    if relative in ('index.html', 'index.txt', 'sitemap.xml'):
        return (3, relative)
    return (2, relative)


def frontend_files(output, repository_root=ROOT):
    if not (output / 'index.html').is_file():
        raise RuntimeError('Static export index.html is missing')
    missing = [name for name in ('sitemap.xml', *BUYER_FILES) if not (output / name).is_file()]
    if missing:
        raise RuntimeError('Required frontend export files are missing: ' + ', '.join(missing))
    pairs = []
    for source in output.rglob('*'):
        if source.is_symlink():
            raise RuntimeError('Refusing a symlink in the public export')
        if not source.is_file():
            continue
        relative = source.relative_to(output).as_posix()
        if any(part.startswith('.env') for part in source.relative_to(output).parts) or source.suffix == '.php':
            raise RuntimeError('Refusing server/private source in the public export')
        if relative != '.htaccess':
            pairs.append((source, relative))
    pairs.sort(key=lambda item: publish_order(item[1]))
    routing = repository_root / '.htaccess'
    if not routing.is_file():
        raise RuntimeError('Repository root Apache rules are missing')
    pairs.append((routing, '.htaccess'))
    return pairs


def unchanged_frontend(release, files):
    """Fail back to a full upload if inventory cannot be trusted."""
    candidates = [(source, relative) for source, relative in files
                  if relative != '.htaccess' and relative.split('/')[0] not in ('api', '.well-known')
                  and re.fullmatch(r'[A-Za-z0-9_.@%+/-]{1,240}', relative)]
    try:
        remote = {}
        for start in range(0, len(candidates), 128):
            remote.update(release.frontend_checksums(
                [relative for _, relative in candidates[start:start + 128]]
            ))
        unchanged = set()
        for source, relative in candidates:
            if relative in remote:
                with source.open('rb') as stream:
                    if hashlib.file_digest(stream, 'sha256').hexdigest() == remote[relative]:
                        unchanged.add(relative)
        return unchanged
    except (OSError, RuntimeError, ValueError):
        print('Frontend checksum inventory unavailable; uploading the complete export.', flush=True)
        return set()


def deploy(release, output, repository_root=ROOT, *, skip_unchanged=False):
    files = frontend_files(output, repository_root)
    release.prepare()
    release.acquire()
    backed_up = False
    safe_to_resume = True
    try:
        release.verify_backend_marker()
        release.archive('frontend.tar.gz', release.root, ('./api',))
        backed_up = True
        unchanged = unchanged_frontend(release, files) if skip_unchanged else set()
        uploaded = 0
        for source, relative in files:
            if relative in unchanged:
                continue
            release.upload(source, release.root + '/' + relative)
            uploaded += 1
            if uploaded % 100 == 0:
                print(f'Uploaded {uploaded}/{len(files) - len(unchanged)} frontend files')
        print(f'Frontend transfer: {uploaded} uploaded; {len(unchanged)} verified unchanged.', flush=True)
        for path in ['/', '/sitemap.xml', '/api/health', '/dashboard/leads/50/', *BUYER_PATHS]:
            release.health(path)
        release.write_json(release.root + '/.well-known/tgs-release.json',
                           {'commit': release.sha, 'backend_commit': release.sha, 'files': len(files)})
        print(f'FRONTEND_RELEASE_OK {release.sha}; backup: {release.backup}')
    except Exception:
        if backed_up:
            safe_to_resume = False
            release.restore('frontend.tar.gz', release.root, ('./api',))
            safe_to_resume = True
            print('Previous frontend restored; backup retained privately.')
        raise
    finally:
        if safe_to_resume:
            release.unlock_release()


def main():
    release = connect()
    try:
        deploy(release, Path(os.environ.get('LOCAL_OUT', ROOT / 'frontend/out')),
               skip_unchanged=os.environ.get('TGS_FRONTEND_SKIP_UNCHANGED') == '1')
    finally:
        release.close()


if __name__ == '__main__':
    try:
        main()
    except Exception as error:
        print(f'FRONTEND_DEPLOY_FAILED: {error}', file=sys.stderr)
        sys.exit(1)
