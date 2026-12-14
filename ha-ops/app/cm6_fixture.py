"""Synthetic CM6 prototype inputs and read-only review; imported by dev harness only.

No caller supplies a filesystem path. A review is not an operation approval.
"""
import hashlib
import json
import os
import re
import selectors
import shutil
import subprocess
import tempfile
import time
import threading
from pathlib import Path

MAX_BYTES = 65536
MAX_LINES = 4096
MAX_BODY = 400000  # JSON escaping of one admitted UTF-8 document plus identity.
MAX_DIFF = 400000
DIFF_TIMEOUT = 3.0
POLICY = 'regular UTF-8 text only; content only; no attributes or parent changes'
DIRECTIONS = {'ha-to-git', 'git-to-ha'}


def text_policy(value):
    if not isinstance(value, str) or '\x00' in value:
        raise ValueError('Only lossless UTF-8 regular text is supported.')
    try:
        raw = value.encode('utf-8', errors='strict')
    except UnicodeError as exc:
        raise ValueError('Only lossless UTF-8 regular text is supported.') from exc
    if len(raw) > MAX_BYTES or value.count('\n') + 1 > MAX_LINES:
        raise ValueError(f'Document exceeds {MAX_BYTES} bytes or {MAX_LINES} lines; nothing was truncated.')
    plain = value.removeprefix('\ufeff')
    crlf = '\r\n' in plain
    rest = plain.replace('\r\n', '')
    if '\r' in rest or (crlf and '\n' in rest):
        raise ValueError('Mixed newline styles are unsupported.')
    return raw, dict(bom=value.startswith('\ufeff'), newline='CRLF' if crlf else 'LF', final_newline=plain.endswith('\n'))


def snapshot(case='representative'):
    if case == 'universal':
        g = 'title: Home configuration\nkeep: target-only\n\nlight: off\n' + ''.join(f'context_{i}: unchanged\n' for i in range(1, 13)) + 'obsolete: remove me\n' + ''.join(f'context_{i}: unchanged\n' for i in range(13, 29)) + 'name: Old room\n' + ''.join(f'context_{i}: unchanged\n' for i in range(29, 37)) + 'message: "Привет 😀"\nwrapped: ' + 'one bounded wrapped line ' * 12 + '\n'
        h = g.replace('light: off', 'light: on').replace('obsolete: remove me\n', '').replace('name: Old room', 'name: New room').replace('context_20: unchanged\n', 'context_20: unchanged\nnew_helper: included addition\n')
        identity = hashlib.sha256(json.dumps([case, 'universal.yaml', h, g, POLICY], ensure_ascii=False).encode()).hexdigest()
        return dict(ok=True, capability='cm6-fixture-v1', identity=identity, case=case, path='universal.yaml', H=h, G=g, metadata_policy=POLICY, max_bytes=MAX_BYTES, max_lines=MAX_LINES)
    if case not in {'representative', 'large', 'wrapped', 'crlf', 'bom', 'empty', 'json'}:
        raise ValueError('Unknown fixed synthetic fixture. No filesystem paths are accepted.')
    count = 180 if case == 'representative' else 2000 if case == 'large' else 60
    lines = [f'item_{i:04d}: value {i}' for i in range(1, count)]
    # Separate blocks permit a mixed result without accepting source-only keep text.
    middle = '\n'.join(lines) + '\n'
    g = 'title: Git target\nkeep: target-only\n\nold: replace me\nunchanged: separator\nremove: obsolete\n' + middle
    h = 'title: Home Assistant\nkeep: HA-source-only\n\nold: replacement\nunchanged: separator\ninsert: accepted\n' + middle
    if case in {'representative', 'wrapped'}:
        g += 'wrapped: ' + 'long wrapped value ' * (40 if case == 'representative' else 1000) + '\n'
        h += 'wrapped: ' + 'long wrapped value ' * (40 if case == 'representative' else 1000) + '\n'
    if case == 'crlf':
        g, h = g.replace('\n', '\r\n'), h.replace('\n', '\r\n')
    if case == 'bom':
        g, h = '\ufeffкириллица: "😀\tvalue"\n' + g.rstrip('\n'), '\ufeffкириллица: "😀\tnew"\n' + h.rstrip('\n')
    if case == 'empty':
        g, h = '', 'created: text without final newline'
    if case == 'json':
        g, h = '{"name":"Git","keep":true}\n', '{"name":"HA","keep":true}\n'
    text_policy(g)
    text_policy(h)
    path = 'fixture.json' if case == 'json' else 'fixture.yaml'
    identity = hashlib.sha256(json.dumps([case, path, h, g, POLICY], ensure_ascii=False).encode()).hexdigest()
    return dict(ok=True, capability='cm6-fixture-v1', identity=identity, case=case, path=path, H=h, G=g,
                metadata_policy=POLICY, max_bytes=MAX_BYTES, max_lines=MAX_LINES)


class UniversalStore:
    """One atomic synthetic file pair per owned harness; GET never changes it."""
    def __init__(self):
        self.lock = threading.RLock()
        self.generation = 0
        self.current = snapshot('universal')

    def read(self):
        with self.lock:
            return dict(self.current)

    def mutate(self, body):
        if not isinstance(body, dict) or set(body) != {'scenario'} or body['scenario'] not in {'baseline', 'independent', 'overlap', 'source-overlap', 'source-disjoint', 'combined'}:
            raise ValueError('Exact predefined universal scenario required.')
        with self.lock:
            fresh = snapshot('universal')
            mode = body['scenario']
            if mode in {'independent', 'combined'}:
                fresh['G'] = fresh['G'].replace('keep: target-only', 'keep: refreshed target')
            if mode == 'overlap':
                fresh['G'] = fresh['G'].replace('light: off', 'light: external target')
            if mode == 'source-overlap':
                fresh['H'] = fresh['H'].replace('light: on', 'light: newer source')
            if mode in {'source-disjoint', 'combined'}:
                fresh['H'] = fresh['H'].replace('Привет', 'Здравствуйте')
            self.generation += 1
            fresh['identity'] = hashlib.sha256(json.dumps([fresh['H'], fresh['G'], POLICY, self.generation], ensure_ascii=False).encode()).hexdigest()
            self.current = fresh
            return dict(ok=True, identity=fresh['identity'], generation=self.generation)

    def assert_current(self, identity):
        with self.lock:
            if self.current['identity'] != identity:
                raise ValueError('File changed during review; Reload File before reviewing again.')


def syntax_check(path, result):
    if path.endswith('.json'):
        def reject_constant(value):
            raise ValueError('Nonstandard JSON constant is unsupported.')
        json.loads(result.removeprefix('\ufeff'), parse_constant=reject_constant)
    else:
        # Parsing events never constructs tagged objects or resolves !include paths.
        # Import is fixture-local: normal production startup needs no PyYAML.
        import yaml
        depth = 0
        for event in yaml.parse(result):
            if isinstance(event, (yaml.MappingStartEvent, yaml.SequenceStartEvent)):
                depth += 1
                if depth > 100:
                    raise ValueError('YAML nesting exceeds the prototype syntax limit.')
            elif isinstance(event, (yaml.MappingEndEvent, yaml.SequenceEndEvent)):
                depth -= 1


def native_diff(before, after, *, timeout=DIFF_TIMEOUT, output_limit=MAX_DIFF):
    """Bound capture while running; never inherit a repository or Git hooks/config."""
    git = shutil.which('git')
    if not git:
        raise ValueError('Native Git is unavailable; draft preserved.')
    with tempfile.TemporaryDirectory(prefix='haops-cm6-review-') as scratch:
        root = Path(scratch)
        (root / 'target').write_bytes(before)
        (root / 'result').write_bytes(after)
        env = {'PATH': os.defpath, 'HOME': scratch, 'TMPDIR': scratch, 'LANG': 'C.UTF-8',
               'GIT_CONFIG_NOSYSTEM': '1', 'GIT_CONFIG_GLOBAL': os.devnull,
               'GIT_CONFIG_SYSTEM': os.devnull, 'GIT_TERMINAL_PROMPT': '0',
               'GIT_CEILING_DIRECTORIES': scratch, 'GIT_DISCOVERY_ACROSS_FILESYSTEM': '0'}
        args = [git, '-c', 'core.attributesFile=' + os.devnull, '-c', 'diff.external=',
                'diff', '--no-index', '--no-ext-diff', '--no-textconv', '--no-color',
                '--text', '--', 'target', 'result']
        with subprocess.Popen(args, cwd=scratch, env=env, stdin=subprocess.DEVNULL,
                              stdout=subprocess.PIPE, stderr=subprocess.PIPE) as process:
            output = bytearray()
            captured = 0
            deadline = time.monotonic() + timeout
            try:
                with selectors.DefaultSelector() as selector:
                    selector.register(process.stdout, selectors.EVENT_READ)
                    selector.register(process.stderr, selectors.EVENT_READ)
                    while selector.get_map():
                        remaining = deadline - time.monotonic()
                        if remaining <= 0:
                            raise ValueError('Native Git review timed out; retry is safe.')
                        for key, _mask in selector.select(min(remaining, 0.1)):
                            data = os.read(key.fileobj.fileno(), min(65536, output_limit + 1 - captured))
                            if not data:
                                selector.unregister(key.fileobj)
                            else:
                                captured += len(data)
                                if key.fileobj is process.stdout:
                                    output.extend(data)
                                if captured > output_limit:
                                    raise ValueError('Native Git diff exceeds the review output limit; nothing was truncated.')
                code = process.wait(timeout=max(0.001, deadline - time.monotonic()))
                if code not in (0, 1):
                    raise ValueError('Native Git review failed; draft preserved.')
                return code == 0, output.decode('utf-8', errors='strict')
            except BaseException:
                if process.poll() is None:
                    process.kill()
                process.wait()
                raise


def review(body, store=None):
    if not isinstance(body, dict) or set(body) != {'identity', 'case', 'direction', 'revision', 'result'}:
        raise ValueError('Exact reviewed-draft fields are required.')
    if body['case'] == 'universal' and store is None:
        raise ValueError('Universal review requires its current harness file.')
    source = store.read() if body['case'] == 'universal' else snapshot(body['case'])
    if (body['identity'] != source['identity'] or body['direction'] not in DIRECTIONS
            or type(body['revision']) is not int or not 0 <= body['revision'] <= 1000000):
        raise ValueError('Stale or invalid fixture review identity. Refresh explicitly; draft preserved.')
    raw, policy = text_policy(body['result'])
    syntax_check(source['path'], body['result'])
    target = source['G'] if body['direction'] == 'ha-to-git' else source['H']
    before, _ = text_policy(target)
    noop, diff = native_diff(before, raw)
    if body['case'] == 'universal':
        store.assert_current(source['identity'])
    digest = hashlib.sha256(raw).hexdigest()
    binding = [source['identity'], body['direction'], source['path'], POLICY, body['revision'], digest]
    review_id = 'draft-review:' + hashlib.sha256(json.dumps(binding, separators=(',', ':'), ensure_ascii=False).encode()).hexdigest()
    return dict(ok=True, identity=source['identity'], case=source['case'], direction=body['direction'],
                revision=body['revision'], path=source['path'], metadata_policy=POLICY, digest=digest, review_id=review_id,
                noop=noop, diff=diff, policy=('UTF-8 · ' + policy['newline']
                    + (' · with BOM' if policy['bom'] else ' · without BOM')
                    + (' · with final newline' if policy['final_newline'] else ' · without final newline')), syntax='valid',
                semantic_validation='unavailable: isolated buffer; HA semantics and includes were not checked')
