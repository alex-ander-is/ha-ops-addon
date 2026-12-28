"""Build-only installer for authenticated, pinned age release members."""
import hashlib
import io
import json
from pathlib import Path
import sys
import tarfile
import urllib.request

MEMBERS = {'age': 'directory', **{f'age/{name}': 'file' for name in (
    'age-plugin-tag', 'age-inspect', 'age', 'age-plugin-pq',
    'age-plugin-batchpass', 'LICENSE', 'age-plugin-tagpq', 'age-keygen')}}
MAX_ARCHIVE = 24 * 1024 * 1024


def install(architecture, lock_path, destination=Path('/')):
    lock = json.loads(Path(lock_path).read_bytes())
    entry = lock['architectures'][architecture]
    with urllib.request.urlopen(entry['url'], timeout=60) as response:
        raw = response.read(MAX_ARCHIVE + 1)
    if len(raw) > MAX_ARCHIVE or hashlib.sha256(raw).hexdigest() != entry['sha256']:
        raise ValueError('Pinned age archive authentication failed')
    # No listing or parsing occurs before whole-archive authentication.
    with tarfile.open(fileobj=io.BytesIO(raw), mode='r:gz') as archive:
        members = archive.getmembers()
        names = [item.name.rstrip('/') for item in members]
        if len(names) != len(MEMBERS) or set(names) != set(MEMBERS):
            raise ValueError('Pinned age archive member set differs')
        for item, name in zip(members, names):
            if not (item.isdir() if MEMBERS[name] == 'directory' else item.isfile()):
                raise ValueError('Pinned age archive contains an unsafe member')
            if item.size > MAX_ARCHIVE:
                raise ValueError('Pinned age archive member exceeds budget')
        payloads = {name: archive.extractfile('age/' + name).read(MAX_ARCHIVE + 1)
                    for name in ('age', 'age-keygen', 'LICENSE')}
    for name in ('age', 'age-keygen'):
        if hashlib.sha256(payloads[name]).hexdigest() != entry['binaries'][name]:
            raise ValueError('Pinned age executable digest differs')
    for name, raw in payloads.items():
        relative = 'usr/share/licenses/age/LICENSE' if name == 'LICENSE' else 'usr/local/bin/' + name
        target = destination / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        with target.open('xb') as output:
            output.write(raw)
        target.chmod(0o644 if name == 'LICENSE' else 0o755)


if __name__ == '__main__':
    install(sys.argv[1], sys.argv[2])
