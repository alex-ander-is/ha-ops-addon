"""Bounded full-text candidates bound to current native Preview evidence.

This adapter never writes source mounts, stages an index, or grants operation
ownership. Native Save/Apply retain those responsibilities and acknowledgements.
"""
import hashlib
import json
import math
from pathlib import Path
import re
import tempfile
import time

from native_git import GitFailure, PATCH_DIFF_OPTIONS, PATCH_RESULT_LIMIT
from native_preview import _observe
from native_paths import path_bytes, refusal
from native_storage_tree import storage_file_policy

LIMIT = 65536
MAX_CANDIDATES = 2000
TOTAL_LIMIT = PATCH_RESULT_LIMIT


def text_bytes(value):
    if not isinstance(value, str):
        raise GitFailure('Candidate must be full UTF-8 text', diagnostic_code='candidate_candidate_must_be_full_utf_8_text')
    try:
        raw = value.encode('utf8', 'strict')
    except UnicodeError as error:
        raise GitFailure('Candidate is not lossless UTF-8', diagnostic_code='candidate_candidate_is_not_lossless_utf_8') from error
    if len(raw) > LIMIT or value.count('\n') + 1 > 4096 or '\0' in value:
        raise GitFailure('Candidate exceeds text limits', diagnostic_code='candidate_candidate_exceeds_text_limits')
    content = value.removeprefix('\ufeff')
    remaining = content.replace('\r\n', '')
    if '\r' in remaining or '\r\n' in content and '\n' in remaining:
        raise GitFailure('Mixed candidate line endings are unsupported', diagnostic_code='candidate_mixed_candidate_line_endings_are_unsupported')
    return raw


def syntax(path, value):
    try:
        if path.endswith('.json') or path.startswith('homeassistant/.storage/'):
            def pairs(items):
                result = {}
                for key, value in items:
                    if key in result:
                        raise ValueError('Duplicate JSON key')
                    result[key] = value
                return result
            def constant(value):
                raise ValueError('Nonstandard JSON constant')
            value = json.loads(value.removeprefix('\ufeff'), object_pairs_hook=pairs, parse_constant=constant)
            pending = [(value, 0)]
            while pending:
                node, depth = pending.pop()
                if depth > 100:
                    raise ValueError('JSON nesting limit exceeded')
                if isinstance(node, dict):
                    for key in node:key.encode('utf8','strict')
                    pending.extend((child, depth + 1) for child in node.values())
                elif isinstance(node, list):
                    pending.extend((child, depth + 1) for child in node)
                elif isinstance(node,str):node.encode('utf8','strict')
                elif isinstance(node,float) and not math.isfinite(node):
                    raise ValueError('JSON number exceeds finite range')
        else:
            import yaml
            depth = 0
            for event in yaml.parse(value):
                if isinstance(event, (yaml.MappingStartEvent, yaml.SequenceStartEvent)):
                    depth += 1
                    if depth > 100:
                        raise ValueError('YAML nesting limit exceeded')
                elif isinstance(event, (yaml.MappingEndEvent, yaml.SequenceEndEvent)):
                    depth -= 1
    except Exception as error:
        # Never construct tagged objects or resolve include/secret paths.
        mark = getattr(error, 'problem_mark', None)
        line, column = (getattr(mark, 'line', None), getattr(mark, 'column', None)) if mark else (None, None)
        if isinstance(error, json.JSONDecodeError):
            line, column = error.lineno - 1, error.colno - 1
        location = f' at line {line + 1}, column {column + 1}' if type(line) is int and type(column) is int and 0 <= line <= 4096 and 0 <= column <= LIMIT else ''
        raise GitFailure(f'Candidate syntax validation failed for {path}{location}; draft preserved', diagnostic_code='syntax_invalid', diagnostic_context={'path':path,'line':line+1 if type(line) is int else None,'column':column+1 if type(column) is int else None}) from error


def file_proof(display, path):
    """Only candidate consumers may adopt a refreshed per-file proof."""
    return display.get('candidate_files', {}).get(path, display)


def reload_snapshot(workflow, options, generation, version, ticket, direction, path):
    original = workflow.display_preview(options, generation, version, ticket, direction)
    old = original['details'].get(path)
    if not old or not old.get('eligible') or old.get('entry_kind') == 'directory':
        raise GitFailure('The original Preview did not admit this file', diagnostic_code='candidate_the_original_preview_did_not_admit_this_file')
    evidence = {}
    preview = workflow.preview(options, exact_paths=[path], direction=direction, evidence=evidence)
    row = next((row for row in preview['patches'] if row['path'] == path), None)
    if not row or not row.get('eligible'):
        raise GitFailure('Reload File is unavailable for this path; draft preserved', diagnostic_code='candidate_reload_file_is_unavailable_for_this_path_draft_preserved')
    proof = dict(binding=original['binding'], direction=direction, details={path: row},
                 evidence=evidence, size=len(json.dumps(row).encode()) + evidence['display_size'])
    fresh = snapshot(workflow, options, generation, version, ticket, direction, path, proof=proof)
    # The read may yield; do not install authority into an expired/replaced ticket.
    if workflow.display_preview(options, generation, version, ticket, direction) is not original:
        raise GitFailure('Preview changed during Reload File', diagnostic_code='candidate_preview_changed_during_reload_file')
    workflow._check_display_path(proof, path)
    proofs = dict(original.get('candidate_files', {}))
    proofs[path] = proof
    other_bytes = sum(item['size'] for record in workflow.display_previews.values() if record is not original
                      for item in record.get('candidate_files', {}).values())
    if len(proofs) > MAX_CANDIDATES or other_bytes + sum(item['size'] for item in proofs.values()) > TOTAL_LIMIT:
        raise GitFailure('Per-file Reload proof budget exceeded; use fewer files', diagnostic_code='candidate_per_file_reload_proof_budget_exceeded_use_fewer_files')
    original['candidate_files'] = proofs
    return fresh


def snapshot(workflow, options, generation, version, ticket, direction, path, proof=None):
    if (direction not in {'save', 'apply'} or not isinstance(path, str)
            or not re.fullmatch(r'homeassistant/[A-Za-z0-9_./-]+', path)
            or not (path.startswith('homeassistant/.storage/') or path.endswith(('.yaml','.yml','.json')))):
        raise GitFailure('CM6 is unavailable for this path; use whole-file review', diagnostic_code='candidate_cm6_is_unavailable_for_this_path_use_whole_file_review')
    key = path_bytes(path)
    if refusal(key) or not workflow.scope.load().selected(key):
        raise GitFailure('CM6 path is protected or outside tracked folders', diagnostic_code='candidate_cm6_path_is_protected_or_outside_tracked_folders')
    if path.startswith('homeassistant/.storage/'):
        storage_file_policy(path)
    original = workflow.display_preview(options, generation, version, ticket, direction)
    if proof is None:
        workflow.preview_file(options, generation, version, ticket, direction, path)
    display = proof if proof is not None else file_proof(original, path)
    workflow._check_display_path(display, path)
    if not display['details'].get(path,{}).get('eligible'):
        raise GitFailure('The current Preview did not admit this file', diagnostic_code='candidate_the_current_preview_did_not_admit_this_file')
    # Use Git's certified patch, which already honors core.filemode. Physical
    # chmod bits alone would incorrectly reject content-only edits when false.
    modes = re.search(r'^old mode (100644|100755)\nnew mode (100644|100755)$',
                      display['details'][path].get('patch', ''), re.M)
    if modes and modes[1] != modes[2] or display['details'][path].get('git_mode_change'):
        raise GitFailure('Git executable-mode change requires whole-file selection; CM6 text Result cannot represent it', diagnostic_code='candidate_git_executable_mode_change_requires_whole_file_selection_cm6_text_result_cannot_repre')
    tree = workflow._tree(display['binding'][0]['source'])
    if key in tree and tree[key][0] not in (b'100644', b'100755'):
        raise GitFailure('CM6 requires an existing regular Git file; use whole-file review', diagnostic_code='candidate_cm6_requires_an_existing_regular_git_file_use_whole_file_review')
    before = _observe(workflow.git.root, key)
    H_exists, G_exists = bool(before[1]), key in tree
    if not (H_exists if direction == 'save' else G_exists):
        raise GitFailure('CM6 requires a present source; use whole-file review', diagnostic_code='candidate_cm6_requires_a_present_source_use_whole_file_review')
    live = workflow._read_bounded_file(workflow.git.root, key, False, LIMIT) if H_exists else b''
    git = workflow.encryption.read(display['binding'][0]['source'], path, tree) if G_exists else b''
    if path.startswith('homeassistant/.storage/'):
        storage_file_policy(path, live[:16]); storage_file_policy(path, git[:16])
    try:
        H, G = live.decode('utf8', 'strict'), git.decode('utf8', 'strict')
    except UnicodeError as error:
        raise GitFailure('CM6 requires lossless UTF-8; use whole-file review', diagnostic_code='candidate_cm6_requires_lossless_utf_8_use_whole_file_review') from error
    text_bytes(H); text_bytes(G)
    binding = workflow.display_binding(options, generation, version)
    if _observe(workflow.git.root, key) != before or binding != display['binding']:
        raise GitFailure('Preview is stale; run a fresh Preview.', diagnostic_code='candidate_preview_is_stale_run_a_fresh_preview')
    identity = hashlib.sha256(json.dumps([ticket, path, direction, binding, H, G, H_exists, G_exists], sort_keys=True).encode()).hexdigest()
    return dict(ok=True, capability='cm6-native-v1', identity=identity, path=path,
                H=H, G=G, H_exists=H_exists, G_exists=G_exists, ticket=ticket, direction=direction,
                syntax='json' if path.startswith('homeassistant/.storage/') or path.endswith('.json') else 'yaml')


def capture(workflow, options, generation, version, display, selected, candidates):
    if candidates is None:
        return {}
    if (display is None or not isinstance(candidates, list) or len(candidates) > MAX_CANDIDATES):
        raise GitFailure('Candidates require a current bounded Preview', diagnostic_code='candidate_candidates_require_a_current_bounded_preview')
    result = {}; total = 0
    deadline = time.monotonic() + workflow.git.timeout
    for item in candidates:
        if time.monotonic() > deadline:
            raise GitFailure('Candidate preparation timed out; choose fewer files', diagnostic_code='candidate_candidate_preparation_timed_out_choose_fewer_files')
        if (not isinstance(item, dict) or set(item) != {'path', 'identity', 'revision', 'result', 'result_exists'}
                or type(item['result_exists']) is not bool
                or type(item['revision']) is not int or item['revision'] < 0
                or not isinstance(item['identity'], str) or item['path'] not in selected
                or item['path'] in result):
            raise GitFailure('Exact unique selected candidate schema required', diagnostic_code='candidate_exact_unique_selected_candidate_schema_required')
        ticket = next((key for key, value in workflow.display_previews.items() if value is display), None)
        snap = snapshot(workflow, options, generation, version, ticket, display['direction'], item['path'])
        if item['identity'] != snap['identity']:
            raise GitFailure('Candidate snapshot changed; Reload File', diagnostic_code='candidate_candidate_snapshot_changed_reload_file')
        raw = text_bytes(item['result']); total += len(raw)
        if total > TOTAL_LIMIT:
            raise GitFailure('Aggregate candidate byte limit exceeded', diagnostic_code='candidate_aggregate_candidate_byte_limit_exceeded')
        target_exists = snap['G_exists'] if display['direction'] == 'save' else snap['H_exists']
        if not item['result_exists'] and (raw or target_exists):
            raise GitFailure('Absent Result requires an absent target and empty bytes', diagnostic_code='candidate_absent_result_requires_an_absent_target_and_empty_bytes')
        if item['result_exists']:
            syntax(item['path'], item['result'])
        if time.monotonic() > deadline:
            raise GitFailure('Candidate preparation timed out; choose fewer files', diagnostic_code='candidate_candidate_preparation_timed_out_choose_fewer_files')
        result[item['path']] = dict(item, raw=raw, snapshot=snap,
                                   sha256=hashlib.sha256(raw).hexdigest())
    return result


def patch(workflow, path, before, after, mode=0o644, before_exists=True):
    if before_exists and before == after:
        return b''
    with tempfile.TemporaryDirectory(prefix='cm6-candidate-', dir=workflow.data) as name:
        root = Path(name)
        a, b = root / 'a' / path, root / 'b' / path
        a.parent.mkdir(parents=True); b.parent.mkdir(parents=True)
        if before_exists:
            a.write_bytes(before); a.chmod(mode)
        b.write_bytes(after); b.chmod(mode)
        # Same owned no-index construction as native historical Restore.
        options = PATCH_DIFF_OPTIONS[:-2] + ('--src-prefix=', '--dst-prefix=') if before_exists else PATCH_DIFF_OPTIONS
        directory = root if before_exists else root / 'b'
        return workflow.git._raw(('-C', str(directory), 'diff', '--no-index') + options
                                 + ('--', str(a.relative_to(root)) if before_exists else '/dev/null', str(b.relative_to(directory))),
                                 framed=False, allowed_returncodes=(0, 1), discovery_ceiling=workflow.data)
