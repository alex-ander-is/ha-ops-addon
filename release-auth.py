#!/usr/bin/env python3
"""Lazy optional release credential loading; never log credential contents."""
import os
from pathlib import Path
import re
import stat

LIMIT = 4096


def validate(value):
    if (not isinstance(value, str) or not 1 <= len(value) <= LIMIT
            or re.fullmatch(r'[A-Za-z0-9_.-]+', value, flags=re.ASCII) is None):
        raise ValueError('invalid release token: expected one raw bearer value without whitespace or assignment')
    return value


def token():
    configured = os.environ.get('GITHUB_TOKEN')
    if configured:
        return validate(configured)
    path = Path.home() / '.codex/tokens/ha-ops-github-token'
    try:
        fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
    except FileNotFoundError:
        return None
    except OSError:
        raise ValueError('unsafe or unreadable release token file; use a private regular owned file') from None
    try:
        with os.fdopen(fd, 'rb') as stream:
            info = os.fstat(stream.fileno())
            if (not stat.S_ISREG(info.st_mode) or info.st_uid != os.getuid()
                    or info.st_nlink != 1 or info.st_mode & 0o077 or info.st_size > LIMIT):
                raise ValueError('unsafe release token file: expected private regular owned file at most 4096 bytes')
            raw = stream.read(LIMIT + 1)
    except OSError:
        raise ValueError('unreadable release token file') from None
    if len(raw) > LIMIT:
        raise ValueError('oversized release token file')
    if raw.endswith(b'\r\n'): raw = raw[:-2]
    elif raw.endswith(b'\n'): raw = raw[:-1]
    try: value = raw.decode('ascii')
    except UnicodeError: raise ValueError('invalid release token encoding') from None
    value = validate(value)
    os.environ['GITHUB_TOKEN'] = value  # Trusted release children inherit it without argv.
    return value


if __name__ == '__main__':
    import argparse
    import sys
    argparse.ArgumentParser(description=__doc__).parse_args()
    try:
        token()
    except ValueError as error:
        print(str(error), file=sys.stderr)
        sys.exit(1)
