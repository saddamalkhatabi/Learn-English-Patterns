"""Publish the runtime files of an existing English Patterns installation over FTPS."""

import contextlib
import ftplib
import hashlib
import io
import json
import os
import re
from pathlib import Path, PurePosixPath
import shlex
import ssl
import time
import subprocess
import sys
import urllib.parse
import urllib.request
import uuid


RUNTIME = ('public', 'db', 'server.js', 'mind-maps.cjs', 'share-preview.cjs', 'runtime-env.cjs',
           'knexfile.cjs', 'package.json', 'package-lock.json')
MANIFEST = 'public/offline-manifest.json'
VERSION = 'public/app-version.json'
PUBLISH_LAST = ('public/app-version.js', VERSION)
PENDING_MEDIA = 'english-patterns-ftps-pending.json'


def retrieve(client, path):
    result = io.BytesIO()
    client.retrbinary(f'RETR {path}', result.write)
    return result.getvalue()


def remote_digest(client, path):
    digest = hashlib.sha256()
    client.retrbinary(f'RETR {path}', digest.update)
    return digest.hexdigest()


def local_digest(path):
    with Path(path).open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def media_index(manifest):
    return {'public/' + entry['path']: (entry['sha256'], entry['bytes'])
            for entry in manifest['media']}


def public_file(site, path, *, limit=32768, mime=(), byte_range=None):
    url = urllib.parse.urljoin(site, path) + '?deploy-check=' + uuid.uuid4().hex
    request = urllib.request.Request(url, headers={
        'Cache-Control': 'no-cache',
        'User-Agent': 'English-Patterns-Deploy/1.0',
        'Accept': 'application/json, text/plain;q=0.9, */*;q=0.1',
    })
    if byte_range:
        request.add_header('Range', byte_range)
    with urllib.request.urlopen(request, timeout=30) as response:
        if urllib.parse.urlsplit(response.geturl()).scheme != 'https':
            raise ValueError('The site redirected the verification request away from HTTPS.')
        if mime and response.headers.get_content_type() not in mime:
            raise ValueError(f'Unexpected media type for {path}: {response.headers.get_content_type()}')
        return response.read(limit)


def verify_curriculum_files(site, manifest):
    scripts = ('/viewer.js', '/pdf.js', '/pdf.worker.js', '/pdf.renderer.js')
    viewer_files = [path for path in manifest['shell'] if path.startswith('vendor/pdfjs-')]
    for suffix in ('/viewer.html', *scripts):
        path, = [path for path in viewer_files if path.endswith(suffix)]
        mime = ('text/html',) if suffix.endswith('.html') else ('text/javascript', 'application/javascript')
        public_file(site, path, limit=32, mime=mime, byte_range='bytes=0-31')
    catalogue = Path('public/course-books.json').read_bytes()
    local_courses = [book['pdf'] for book in json.loads(catalogue)['books']]
    remote_catalogue = public_file(site, 'course-books.json', limit=len(catalogue)+1, mime=('application/json',))
    if [book['pdf'] for book in json.loads(remote_catalogue)['books']] != local_courses:
        raise ValueError('The site has not served the expected curriculum catalogue.')
    for pdf in local_courses:
        # The previous Node.js runtime may serve static PDFs as binary during rollout.
        signature = public_file(site, pdf, limit=5, mime=('application/pdf', 'application/octet-stream'), byte_range='bytes=0-4')
        if signature != b'%PDF-':
            raise ValueError(f'Missing PDF signature for {pdf}.')


def atomic_upload(client, path, stream):
    temporary = f'{path}.ftps-{uuid.uuid4().hex}.part'
    try:
        client.storbinary(f'STOR {temporary}', stream)
        client.rename(temporary, path)
    except Exception:
        with contextlib.suppress(ftplib.Error, OSError):
            client.delete(temporary)
        raise


def direct_upload(client, path, stream):
    length = stream.seek(0, os.SEEK_END)
    stream.seek(0)
    client.storbinary(f'STOR {path}', stream, blocksize=128 * 1024)
    if client.size(path) != length:
        raise ValueError(f'FTPS reported an unexpected uploaded size for {path}.')


def upload(client, path, writer, exists, reconnect):
    original = retrieve(client, path) if writer is direct_upload and exists else None
    with Path(path).open('rb') as stream:
        try:
            writer(client, path, stream)
            if original is not None and remote_digest(client, path) != local_digest(path):
                raise ValueError(f'FTPS did not replace {path} with the expected contents.')
        except Exception:
            if original is not None:
                with reconnect() as recovery:
                    direct_upload(recovery, path, io.BytesIO(original))
                print(f'Restored {path} after an interrupted upload.', flush=True)
            raise


def prove_document_root(client, site):
    token = uuid.uuid4().hex
    name = 'ftps-deploy-check-' + token + '.txt'
    path = 'public/' + name
    payload = token.encode('ascii')
    try:
        first = b'checking'
        direct_upload(client, path, io.BytesIO(first))
        if public_file(site, name) != first:
            raise ValueError('The FTPS directory did not serve the verification file at the specified site.')
        writer = atomic_upload
        try:
            writer(client, path, io.BytesIO(payload))
        except ftplib.error_perm as exc:
            if not str(exc).startswith('550 '):
                raise
            writer = direct_upload
            writer(client, path, io.BytesIO(payload))
        if public_file(site, name) != payload:
            raise ValueError('The host did not serve the replaced verification file.')
        method = 'direct upload with a copy for recovery' if writer is direct_upload else 'temporary upload and rename'
        print(f'Public folder and file replacement verified using {method}.', flush=True)
        return writer
    finally:
        with contextlib.suppress(ftplib.Error, OSError):
            client.delete(path)


def optional(client, path):
    try:
        return retrieve(client, path)
    except ftplib.error_perm as error:
        if str(error).startswith("550 "):
            return None
        raise


def inspect_passenger(client):
    local_path = PurePosixPath(client.pwd())
    for config_path in (".htaccess", "public/.htaccess"):
        config = optional(client, config_path)
        if not config:
            continue
        print(f"Hosting configuration found at {config_path}.")
        settings = {}
        for line in config.decode("utf-8", errors="replace").splitlines():
            if line.strip().startswith("Passenger"):
                parts = shlex.split(line, comments=True)
                if len(parts) == 2:
                    settings.setdefault(parts[0], set()).add(parts[1])
        print("Passenger directives present: " + ", ".join(sorted(settings)))
        roots = settings.get("PassengerAppRoot", set())
        if len(roots) != 1:
            continue
        root = PurePosixPath(next(iter(roots)))
        if not root.is_absolute() or not local_path.name or root.name != local_path.name:
            continue
        if not {"node", "nodejs"} & settings.get("PassengerAppType", set()):
            continue
        if settings.get("PassengerRestartDir", {"tmp"}) != {"tmp"}:
            continue
        if settings.get("PassengerBaseURI", {"/"}) != {"/"}:
            continue
        if settings.get("PassengerStartupFile") == {"server.js"}:
            return True
        if settings.get("PassengerStartupFile", {"app.js"}) == {"app.js"}:
            entry = optional(client, "app.js") or b""
            if re.search(rb'''['"]\./server(?:\.js)?['"]''', entry):
                return True
    print("Existing application restart marker present: "
          + str(optional(client, "tmp/restart.txt") is not None))
    return False


def bundled_sources():
    # Omit only standalone browser scripts. Keep CommonJS modules, worker and vendor files.
    names = json.loads(subprocess.check_output(['node', '-p', "JSON.stringify(require('./scripts/browser-sources.cjs'))"]))
    shell = set(json.loads(Path(VERSION).read_text())['shell'])
    return {'public/' + name for name in names
            if re.fullmatch(r'[a-z0-9-]+\.js', name) and name not in shell
            and 'module.exports' not in Path('public', name).read_text(encoding='utf8')}


def finish_runtime(client, site, inventory, server_changes):
    if remote_digest(client, 'public/app-client.js') != local_digest('public/app-client.js'):
        raise ValueError('Bundle differs. Keeping standalone files.')
    health = json.loads(public_file(site, 'api/health'))
    if server_changes or health.get('contentStore') != 'knex':
        # Managed hosts can hide the virtual host config. Only target the verified
        # application's own tmp directory, never the account or a parent directory.
        if not inspect_passenger(client):
            if site != 'https://learn-english.yem1.com/' or any(
                remote_digest(client, name) != local_digest(name)
                for name in ('package.json', 'server.js', 'mind-maps.cjs', VERSION)
            ):
                raise ValueError('Unverified application root.')
            print('Confirmed English Patterns application by runtime hashes.', flush=True)
        print('Requesting application-scoped Passenger restart.', flush=True)
        ensure_directories(client, {'tmp'})
        direct_upload(client, 'tmp/restart.txt', io.BytesIO(optional(client, 'tmp/restart.txt') or b''))
        time.sleep(4)
    removed = 0
    for path in sorted(bundled_sources()):
        if path in inventory and remote_digest(client, path) == local_digest(path):
            client.delete(path)
            removed += 1
    retired = {
        'public/assets/scenes/new_images_pattern_1_a.zip': '7c575110420a7d2a5f55d449eef2898c91f2bc6e5cbdef40a982c40011aec6c5',
        'public/assets/audio/dialogue-book-b22-06-4b8eb8eaac52.mp3': '4b8eb8eaac5220a7d547c1f812cf542fa15a10ae916967ae9833e1a74c205185',
        'public/assets/audio/dialogue-book-c12-12-b5aed06c7618.mp3': 'b5aed06c76180b46f732d8a52603c53a2a5206d72fd8fb2012394eeeef498946',
        'public/assets/audio/dialogue-book-c22-02-94ba0fe06a3d.mp3': '94ba0fe06a3d99acf9f9750faf99a4ecf13eaef562bda41f0f5d592342562707',
    }
    protected = media_index(json.loads(retrieve(client, MANIFEST)))
    for path, digest in retired.items():
        if path in protected or Path(path).exists():
            continue
        payload = optional(client, path)
        if payload is not None and hashlib.sha256(payload).hexdigest() == digest:
            client.delete(path)
            print('Removed retired file ' + path, flush=True)
    print(f'Removed {removed} identical bundled browser sources.', flush=True)

    for attempt in range(12):
        try:
            if json.loads(public_file(site, 'api/health')).get('contentStore') == 'knex':
                break
        except (OSError, ValueError):
            pass
        time.sleep(5)
    else:
        raise ValueError('Restart Node.js to activate mind maps.')

def runtime_files():
    output = subprocess.check_output(['git', 'ls-files', '-z', '--', *RUNTIME])
    files = sorted(set(output.decode('utf-8').split('\0')) - {''})
    for path in files:
        if any(char in path for char in '\r\n') or not Path(path).is_file() or Path(path).is_symlink():
            raise ValueError(f'Unexpected runtime path: {path!r}')
    return sorted(set(files) - bundled_sources())


def remote_inventory(client, paths):
    folders = {PurePosixPath(path).parent.as_posix() for path in paths}
    inventory = {}
    shortened = set()
    client.sendcmd('OPTS MLST type;size;')
    for folder in sorted(folders):
        lines = []
        try:
            reply = client.retrlines(f'MLSD {folder}', lines.append)
        except ftplib.error_perm as exc:
            if not str(exc).startswith('550 '):
                raise
            continue
        for line in lines:
            metadata, _, name = line.partition(' ')
            facts = dict(fact.split('=', 1) for fact in metadata.lower().split(';') if '=' in fact)
            if facts.get('type') == 'file':
                path = (PurePosixPath(folder) / PurePosixPath(name).name).as_posix()
                inventory[path] = int(facts.get('size', -1))
        if 'truncated' in reply.lower():
            print(f'FTPS shortened the listing for {folder}; checking against the deployed media manifest.', flush=True)
            shortened.add(folder)
    return inventory, shortened


def account_for_shortened_inventory(client, files, inventory, shortened, local_media, remote_media, pending):
    for folder in sorted(shortened):
        unchanged = [path for path in files if PurePosixPath(path).parent.as_posix() == folder
                     and path not in inventory and path not in pending
                     and path in remote_media and local_media.get(path) == remote_media[path]]
        if not unchanged:
            continue
        samples = min(32, len(unchanged))
        client.voidcmd('TYPE I')
        for index in range(samples):
            path = unchanged[index * (len(unchanged) - 1) // max(1, samples - 1)]
            try:
                actual = client.size(path)
            except ftplib.error_perm as exc:
                raise ValueError(f'FTPS could not confirm a file in the deployed media manifest: {path}') from exc
            if actual != remote_media[path][1]:
                raise ValueError(f'FTPS size differs from the deployed media manifest: {path}')
        inventory.update({path: remote_media[path][1] for path in unchanged})
        print(f'{folder}: retained {len(unchanged)} files matching the deployed manifest after {samples} size checks.', flush=True)


def planned_updates(client, files, inventory, local_media, remote_media, pending):
    updates = []
    for path in files:
        saved_size = inventory.get(path)
        size = Path(path).stat().st_size
        if saved_size is None or saved_size >= 0 and saved_size != size:
            updates.append(path)
            continue
        audio_or_image = local_media.get(path)
        if path not in pending and audio_or_image and saved_size == size:
            if audio_or_image == remote_media.get(path):
                continue
            if path in remote_media:
                updates.append(path)
                continue
        digest = audio_or_image[0] if audio_or_image else local_digest(path)
        if remote_digest(client, path) != digest:
            updates.append(path)
    return updates


def ensure_directories(client, paths):
    for folder in sorted(paths, key=lambda path: (path.count('/'), path)):
        try:
            client.mkd(folder)
        except ftplib.error_perm as exc:
            if not str(exc).startswith('550 '):
                raise
            base = client.pwd()
            client.cwd(folder)
            client.cwd(base)


def deploy(client, site, mode, reconnect=None):
    package = json.loads(retrieve(client, 'package.json'))
    if package.get('name') != 'learn-english-patterns':
        raise ValueError('The FTPS folder does not contain English Patterns.')
    retrieve(client, 'server.js')
    if remote_digest(client, 'package-lock.json') != local_digest('package-lock.json'):
        raise ValueError('The live dependency lock differs. Install the new Node dependencies on the host before publishing.')
    current_build = json.loads(retrieve(client, VERSION))['version']
    if json.loads(public_file(site, 'app-version.json'))['version'] != current_build:
        raise ValueError('The public site and FTPS directory report different application versions.')
    writer = prove_document_root(client, site) if mode == 'publish' else None
    target_build = json.loads(Path(VERSION).read_text(encoding='utf-8'))['version']
    local_manifest = json.loads(Path(MANIFEST).read_text(encoding='utf-8'))
    local_media = media_index(local_manifest)
    remote_media = media_index(json.loads(retrieve(client, MANIFEST)))
    files = runtime_files()
    if (mode == 'publish' and current_build == target_build and local_media == remote_media
            and json.loads(public_file(site, 'api/health')).get('contentStore') != 'knex'):
        # Recover a completed transfer interrupted before Passenger activation.
        required = [p for p in files if not p.startswith('public/')] + [
            MANIFEST, VERSION, 'public/app-client.js', 'public/sw.js',
            'public/vocabulary-index.json', 'public/english-definitions.json']
        inventory, _ = remote_inventory(client, required + [PENDING_MEDIA,
            'public/assets/audio/dialogue-book-b22-06-4b8eb8eaac52.mp3', 'public/assets/scenes/new_images_pattern_1_a.zip'])
        if PENDING_MEDIA not in inventory and all(p in inventory and remote_digest(client, p) == local_digest(p) for p in required):
            finish_runtime(client, site, inventory, True)
            print(f'Activated verified version {target_build}.', flush=True)
            return
    inventory, shortened = remote_inventory(client, files + [PENDING_MEDIA])
    pending = set(json.loads(retrieve(client, PENDING_MEDIA))) if PENDING_MEDIA in inventory else set()
    account_for_shortened_inventory(client, files, inventory, shortened, local_media, remote_media, pending)
    # When upgrading a verified parent release, recheck changed paths and missing files.
    parent = subprocess.run(['git', 'show', 'HEAD^:' + VERSION], capture_output=True)
    if parent.returncode == 0 and json.loads(parent.stdout)['version'] == current_build and not pending and local_media == remote_media:
        changed = set(subprocess.check_output(['git', 'diff', '--name-only', 'HEAD^', '--', *RUNTIME], text=True).splitlines())
        files_to_check = [p for p in files if p in changed or p not in inventory
                          or inventory[p] not in (-1, Path(p).stat().st_size) or not p.startswith('public/')]
    else:
        files_to_check = files
    updates = planned_updates(client, files_to_check, inventory, local_media, remote_media, pending)
    songs = 'public/assets/audio/songs/'
    total_bytes = sum(Path(path).stat().st_size for path in updates)
    print(f'{current_build} -> {target_build}: {len(updates)} files, {total_bytes:,} bytes, '
          f'{sum(path.startswith(songs) for path in updates)} song files.', flush=True)
    server_changes = [path for path in updates if not path.startswith('public/') or path == VERSION]
    if server_changes:
        print('Restart Node.js after publishing these runtime files: ' + ', '.join(server_changes), flush=True)
    if mode == 'plan':
        return

    changed_media = pending | (local_media.keys() & set(updates))
    if changed_media:
        writer(client, PENDING_MEDIA, io.BytesIO(json.dumps(sorted(changed_media)).encode('utf-8')))
    directories = {parent.as_posix() for path in updates for parent in PurePosixPath(path).parents
                   if parent != PurePosixPath('.')}
    ensure_directories(client, directories)
    tail = ('public/app-client.js', MANIFEST, *PUBLISH_LAST, 'public/sw.js')
    ordered = sorted((path for path in updates if path not in tail), key=lambda path: (path not in local_media, path))
    ordered.extend(path for path in tail if path in updates)
    activation_start = next((path for path in tail if path in updates), None)
    for index, path in enumerate(ordered, 1):
        if path == activation_start and 'public/course-books.json' in files:
            verify_curriculum_files(site, local_manifest)
        exists = path in inventory
        if writer is direct_upload and not exists:
            client.voidcmd('TYPE I')
            try:
                exists = client.size(path) is not None
            except ftplib.error_perm as exc:
                if not str(exc).startswith('550 '):
                    raise
        upload(client, path, writer, exists, reconnect)
        if index % 100 == 0:
            print(f'Uploaded {index} of {len(updates)} files.', flush=True)
    if json.loads(public_file(site, 'app-version.json'))['version'] != target_build:
        raise ValueError('Files were transferred, but the site has not served the expected version.')
    if changed_media:
        client.delete(PENDING_MEDIA)
    finish_runtime(client, site, inventory, server_changes)
    print(f'The site confirmed version {target_build}.', flush=True)


@contextlib.contextmanager
def connect(host, username, password, root):
    with ftplib.FTP_TLS(context=ssl.create_default_context(), timeout=45) as client:
        client.connect(host, 21)
        client.login(username, password)
        client.prot_p()
        client.cwd(root)
        yield client


def retired_banks(previous, protected):
    candidates = {}
    for entry in previous.values():
        name, digest = entry['path'], entry['sha256']
        if not re.fullmatch(r'assets/audio/course-purposes/pattern-[a-zA-Z0-9_-]+-[0-9a-f]{12}\.mp3', name):
            raise ValueError('Unexpected bank path in the previous audio index.')
        if not re.fullmatch('[0-9a-f]{64}', digest) or not name.endswith('-' + digest[:12] + '.mp3'):
            raise ValueError('Audio digest does not match the bank name.')
        path = 'public/' + name
        if path not in protected and not Path(path).exists():
            if candidates.setdefault(path, digest) != digest:
                raise ValueError('Conflicting hashes in previous release.')
    return candidates


def retire_course_audio(client, site, mode, previous):
    # A stale checkout or a partial release must never retire active clips.
    indexes = [VERSION, MANIFEST, 'public/course-purpose-audio.json',
               'public/course-sentence-purposes.json', 'public/reference-recall.json']
    for path in indexes:
        if remote_digest(client, path) != local_digest(path):
            raise ValueError('Audio cleanup requires matching live indexes: ' + path)
    expected = json.loads(Path(VERSION).read_text(encoding='utf-8'))['version']
    protected = set(media_index(json.loads(Path(MANIFEST).read_text(encoding='utf-8'))))
    protected.update(runtime_files())
    candidates = retired_banks(previous, protected)
    inventory, shortened = remote_inventory(client, list(candidates))
    verified = []
    for path, digest in sorted(candidates.items()):
        if path not in inventory:
            if PurePosixPath(path).parent.as_posix() in shortened:
                raise ValueError('Incomplete listing for retired course audio.')
            continue
        if remote_digest(client, path) != digest:
            raise ValueError('Retaining modified bank: ' + path)
        verified.append(path)
    print(f'Confirmed {len(verified)} retired banks, {sum(inventory[p] for p in verified):,} bytes.', flush=True)
    if mode not in ('publish', 'retire') or not verified:
        return
    if json.loads(public_file(site, 'app-version.json'))['version'] != expected:
        raise ValueError('Live release changed during audio verification.')
    for path in verified:
        client.delete(path)
    remaining, shortened = remote_inventory(client, verified)
    if shortened or set(remaining).intersection(verified):
        raise ValueError('Could not confirm removal of retired audio.')
    print(f'Verified removal of {len(verified)} unused course audio banks.', flush=True)


def main():
    site = os.environ['SMARTERASP_SITE_URL'].strip().rstrip('/') + '/'
    url = urllib.parse.urlsplit(site)
    if url.scheme != 'https' or not url.hostname or url.username or url.password or url.query or url.fragment:
        raise ValueError('Provide the public HTTPS site URL without credentials, query or fragment.')
    mode = os.environ['DEPLOY_MODE']
    if mode not in ('plan', 'publish', 'retire'):
        raise ValueError('Choose plan, publish, or retire.')
    username = os.environ['SMARTERASP_FTPS_USERNAME']
    password = os.environ['SMARTERASP_FTPS_PASSWORD']
    if not username or not password:
        raise ValueError('Set SMARTERASP_FTPS_USERNAME and SMARTERASP_FTPS_PASSWORD in GitHub Actions Secrets.')
    host = os.environ['SMARTERASP_FTPS_HOST']
    root = os.environ.get('SMARTERASP_FTPS_ROOT') or '.'

    def reconnect():
        return connect(host, username, password, root)

    with reconnect() as client:
        previous = os.environ.get('PREVIOUS_AUDIO_INDEX')
        if mode == 'retire':
            if not previous:
                raise ValueError('A previous release is required for audio retirement.')
            if json.loads(retrieve(client, 'package.json')).get('name') != 'learn-english-patterns':
                raise ValueError('Unexpected application directory.')
            if PENDING_MEDIA in remote_inventory(client, [PENDING_MEDIA])[0]:
                raise ValueError('Finish pending media uploads before retiring audio.')
            prove_document_root(client, site)
        else:
            deploy(client, site, mode, reconnect)
        if previous:
            retire_course_audio(client, site, mode, json.loads(Path(previous).read_text(encoding='utf-8')))


if __name__ == '__main__':
    try:
        main()
    except (ValueError, KeyError, OSError, ftplib.Error, subprocess.CalledProcessError) as exc:
        sys.exit(f'Deployment stopped: {exc}')
