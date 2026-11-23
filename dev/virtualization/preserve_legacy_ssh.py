#!/usr/bin/env python3
"""Explicit pre-upgrade handoff, streamed into an AVAILABLE old container.

Copies only its own flat SSH material to persistent /data/auth/ssh. It never
changes source files, SSH trust, the standard SSH path, or running services.
No HA Ops imports: this also works when native_transition.py is not installed.
Run as the App's owner, while its private storage has no concurrent writers.
"""
import argparse
from contextlib import contextmanager
import json
import os
from pathlib import Path
import re
import secrets
import stat

LIMIT = 128 * 1024


class Refusal(RuntimeError):
    pass


@contextmanager
def directory(path):
    path = Path(path)
    if not path.is_absolute() or '..' in path.parts:
        raise Refusal('Absolute canonical directory required')
    fd = os.open('/', os.O_RDONLY | os.O_DIRECTORY)
    try:
        for part in path.parts[1:]:
            child = os.open(part, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW, dir_fd=fd)
            os.close(fd)
            fd = child
        info = os.fstat(fd)
        if info.st_uid != os.geteuid() or info.st_mode & 0o022:
            raise Refusal('Unsafe directory owner or permissions')
        yield fd
    finally:
        os.close(fd)


def read(parent, name, private=False, canonical=None, identities=None, forbidden=()):
    fd = os.open(name, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=parent)
    try:
        before = os.fstat(fd)
        if (not stat.S_ISREG(before.st_mode) or before.st_uid != os.geteuid()
                or before.st_nlink != 1 or before.st_size > LIMIT
                or before.st_mode & (0o077 if private else 0o022)):
            raise Refusal('Unsafe or oversized SSH material')
        raw = bytearray()
        while len(raw) <= LIMIT:
            part = os.read(fd, min(65536, LIMIT + 1 - len(raw)))
            if not part:
                break
            raw.extend(part)
        fields = lambda s: (s.st_dev, s.st_ino, s.st_mode, s.st_uid, s.st_gid,
                            s.st_nlink, s.st_size, s.st_mtime_ns, s.st_ctime_ns)
        if (len(raw) > LIMIT or fields(before) != fields(os.fstat(fd))
                or fields(before) != fields(os.stat(name, dir_fd=parent, follow_symlinks=False))):
            raise Refusal('SSH material changed during observation')
        identity = (before.st_dev, before.st_ino)
        if identities is not None:
            identities.add(identity)
        if identity in forbidden:
            raise Refusal('SSH destination overlaps original source')
        if canonical is not None:
            if bytes(raw) != canonical:
                raise Refusal('Persistent SSH destination changed')
            exact_mode(fd, 0o600, forbidden)
        return bytes(raw)
    finally:
        os.close(fd)


def exact_mode(fd, mode, forbidden=()):
    info = os.fstat(fd)
    if (info.st_dev, info.st_ino) in forbidden:
        raise Refusal('SSH destination overlaps original source')
    if stat.S_IMODE(os.fstat(fd).st_mode) != mode:
        os.fchmod(fd, mode)
    os.fsync(fd)
    if stat.S_IMODE(os.fstat(fd).st_mode) != mode:
        raise Refusal('Exact persistent SSH mode is unsupported')


def private_directory(parent, name, forbidden):
    with directory(parent) as fd:
        created = False
        try:
            os.mkdir(name, 0o700, dir_fd=fd)
            created = True
        except FileExistsError:
            pass
        child = os.open(name, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW, dir_fd=fd)
        try:
            info = os.fstat(child)
            if info.st_uid != os.geteuid() or info.st_mode & 0o077:
                raise Refusal('Unsafe persistent SSH directory')
            if created:
                exact_mode(child, 0o700, forbidden)
            os.fsync(child)
        finally:
            os.close(child)
        os.fsync(fd)


def preserve(data=Path('/data'), ssh=Path('/root/.ssh')):
    data, ssh = Path(data), Path(ssh)
    sources = []
    source_identities = set()
    with directory(ssh) as fd:
        info = os.fstat(fd)
        source_identities.add((info.st_dev, info.st_ino))
        names = os.listdir(fd)
        if len(names) > 64:
            raise Refusal('Bounded flat SSH directory required')
        for name in names:
            if not (name in {'known_hosts', 'known_hosts.old', 'authorized_keys'}
                    or re.fullmatch(r'id_[A-Za-z0-9_-]+(?:\.pub)?', name)):
                raise Refusal('Unsupported SSH entry; explicit handoff required')
        for name in names:
            if name.startswith('id_') and (name[:-4] if name.endswith('.pub') else name + '.pub') not in names:
                raise Refusal('Incomplete SSH key pair')
            sources.append((ssh, name, read(fd, name, name.startswith('id_') and not name.endswith('.pub'), identities=source_identities)))
    work = data / 'work'
    with directory(work) as fd:
        info = os.fstat(fd)
        source_identities.add((info.st_dev, info.st_ino))
        pair = ('generated_deploy_key', 'generated_deploy_key.pub')
        present = [name in os.listdir(fd) for name in pair]
        if any(present) and not all(present):
            raise Refusal('Incomplete generated SSH pair')
        if all(present):
            sources.extend((work, name, read(fd, name, name == pair[0], identities=source_identities)) for name in pair)
    private_directory(data, 'auth', source_identities)
    private_directory(data / 'auth', 'ssh', source_identities)
    target = data / 'auth' / 'ssh'
    # Qualify every collision before publishing any file. Existing unknown
    # resources are preserved, never merged, removed, or silently accepted.
    with directory(target) as fd:
        expected = {name: raw for _, name, raw in sources}
        names = set(os.listdir(fd))
        if len(expected) > 64 or len(expected) != len(sources) or names - set(expected):
            raise Refusal('Unknown or duplicate persistent SSH material')
        for name in expected:
            if name == 'generated_deploy_key' or name.startswith('id_') and not name.endswith('.pub'):
                if (name in names) != (name + '.pub' in names):
                    raise Refusal('Incomplete persistent SSH key pair')
        for name in names:
            if read(fd, name, True, forbidden=source_identities) != expected[name]:
                raise Refusal('Persistent SSH destination conflict')
        # Normalize only the qualified destination directories. Never mutate
        # a source alias, foreign file, or an entry not in the preflighted set.
        with directory(data / 'auth') as auth_fd:
            for owned in (auth_fd, fd):
                info = os.fstat(owned)
                if (info.st_dev, info.st_ino) in source_identities:
                    raise Refusal('SSH destination overlaps original source')
            exact_mode(auth_fd, 0o700, source_identities)
            exact_mode(fd, 0o700, source_identities)
        for source, name, raw in sources:
            if name not in os.listdir(fd):
                temp = '.handoff-' + secrets.token_hex(16)
                leaf = os.open(temp, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600, dir_fd=fd)
                try:
                    with os.fdopen(leaf, 'wb') as stream:
                        exact_mode(stream.fileno(), 0o600, source_identities)
                        stream.write(raw)
                        stream.flush()
                        os.fsync(stream.fileno())
                    os.link(temp, name, src_dir_fd=fd, dst_dir_fd=fd, follow_symlinks=False)
                    os.fsync(fd)
                finally:
                    os.unlink(temp, dir_fd=fd)
                    os.fsync(fd)
            with directory(source) as original:
                if read(original, name) != raw or read(fd, name, True, canonical=raw, forbidden=source_identities) != raw:
                    raise Refusal('SSH handoff readback failed; preserve originals')
        with directory(data / 'auth') as auth_fd:
            if (stat.S_IMODE(os.fstat(auth_fd).st_mode) != 0o700
                    or stat.S_IMODE(os.fstat(fd).st_mode) != 0o700):
                raise Refusal('Persistent SSH directory mode changed')
    return {'ok': True, 'files_verified': len(sources), 'originals_preserved': True,
            'trust_present': 'known_hosts' in expected}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--data', type=Path, default=Path('/data'))
    parser.add_argument('--ssh', type=Path, default=Path('/root/.ssh'))
    args = parser.parse_args()
    try:
        print(json.dumps(preserve(args.data, args.ssh)))
    except (OSError, Refusal):
        parser.exit(1, 'SSH handoff refused; preserve originals and inspect private paths.\n')
