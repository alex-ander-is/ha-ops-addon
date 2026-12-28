"""Shared, deterministic release-file transformation; no publication authority."""
import re
from pathlib import Path
import subprocess


def extract_subject(notes):
    for line in notes.splitlines():
        value = line.strip().lstrip('-* ').strip()
        if value:
            return value
    raise ValueError('changelog needs a nonempty line')


def subject(notes):
    value = extract_subject(notes)
    if len(value) > 72:
        raise ValueError(f'Release subject length {len(value)} exceeds limit 72; rephrase the entire title')
    return value


def historical_commit_message(kind, impact, notes):
    """Reconstruct an already-issued legacy commit identity, never fresh input."""
    return '\n\n'.join([extract_subject(notes)[:72], impact, 'Release-Type: ' + kind, 'Release-Impact: ' + impact])


def commit_arguments(kind, impact, notes):
    return ['-m', subject(notes), '-m', impact, '-m', 'Release-Type: ' + kind,
            '-m', 'Release-Impact: ' + impact, '--', 'ha-ops/config.yaml', 'ha-ops/CHANGELOG.md']


def commit_message(kind, impact, notes):
    return '\n\n'.join([subject(notes), impact, 'Release-Type: ' + kind, 'Release-Impact: ' + impact])


def render(version, notes, config, changelog):
    updated, count = re.subn(r'^version: "[^"]+"$', 'version: "' + version + '"', config, count=1, flags=re.M)
    if count != 1:
        raise ValueError('config.yaml needs exactly one version line')
    if '\n## ' not in changelog:
        raise ValueError('changelog has no version section')
    if '\n## ' + version + '\n' in changelog:
        raise ValueError('changelog already contains ' + version)
    if not re.search(r'^[-*] \S', notes, re.M):
        raise ValueError('changelog needs at least one list item')
    index = changelog.index('\n## ')
    return updated, changelog[:index + 1] + '## ' + version + '\n\n' + notes.strip() + '\n\n' + changelog[index + 1:]


def prepare(version, notes, original=None):
    subject(notes)
    paths = [Path('ha-ops/config.yaml'), Path('ha-ops/CHANGELOG.md')]
    for path, content in zip(paths, render(version, notes, *(original if original is not None else (p.read_text() for p in paths)))):
        path.write_text(content)


if __name__ == '__main__':
    import sys
    if sys.argv[1] in ('subject', 'subject-stdin'):
        notes = sys.stdin.read() if sys.argv[1] == 'subject-stdin' else Path(sys.argv[2]).read_text()
        if not re.search(r'^[-*] \S', notes, re.M): raise SystemExit('changelog needs at least one list item')
        print(subject(notes))
    elif sys.argv[1] == 'commit':
        raise SystemExit(subprocess.call(['git', 'commit', *commit_arguments(sys.argv[2], sys.argv[3], Path(sys.argv[4]).read_text())]))
    else:
        prepare(sys.argv[1], Path(sys.argv[2]).read_text())
