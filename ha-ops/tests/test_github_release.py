import importlib.util
import json
from pathlib import Path
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location('release_github', ROOT / 'release-github.py')
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class GitHubReleaseTests(unittest.TestCase):
    def release(self, **updates):
        return dict(tag_name='3.0.15', draft=False, prerelease=False,
                    published_at='2026-12-09T17:34:32Z', body='Notes',
                    html_url='https://github.com/alex-ander-is/ha-ops-addon/releases/tag/3.0.15', **updates)

    def test_existing_verified_release_never_posts_and_mismatch_never_overwrites(self):
        with patch.object(MODULE, 'request', return_value=self.release()) as api:
            MODULE.publish('3.0.15', 'a' * 40, 'Notes')
            self.assertEqual(api.call_count, 1)
        for field, value in (('draft', True), ('prerelease', True), ('body', 'Other'), ('tag_name', '3.0.14')):
            item=self.release(); item[field]=value
            with self.subTest(field=field), patch.object(MODULE, 'request', return_value=item) as api:
                with self.assertRaises(ValueError):
                    MODULE.publish('3.0.15', 'a' * 40, 'Notes')
                self.assertEqual(api.call_count, 1)

    def test_post_requires_readback_and_uncertain_post_is_never_retried(self):
        item=self.release(); item['body']='Notes\r\n\r\n---\r\nOriginal tagged commit: `abc`'
        self.assertTrue(MODULE.check_release(item,'3.0.15','Notes'))
        with patch.object(MODULE, 'request', side_effect=[None, self.release(), self.release()]) as api:
            MODULE.publish('3.0.15', 'a' * 40, 'Notes')
            self.assertEqual(api.call_count, 3)
            payload=api.call_args_list[1].args[1]
            self.assertEqual(payload['target_commitish'], 'a' * 40)
            self.assertFalse(payload['draft'])
        with patch.object(MODULE, 'request', side_effect=[None, TimeoutError('unknown')]) as api:
            with self.assertRaises(TimeoutError): MODULE.publish('3.0.15', 'a' * 40, 'Notes')
            self.assertEqual(api.call_count, 2)

    def test_delayed_readback_retries_only_get_and_stays_bounded(self):
        for responses, clock, success in (
                ([None, self.release(), None, self.release()], [0, 0], True),
                ([None, self.release(), None, None], [0, 0, 1], False)):
            with self.subTest(success=success), patch.object(MODULE, 'request', side_effect=responses) as api, patch.object(MODULE.time, 'monotonic', side_effect=clock), patch.object(MODULE.time, 'sleep'):
                if success:
                    MODULE.publish('3.0.15', 'a' * 40, 'Notes', readback_timeout=0.5)
                else:
                    with self.assertRaises(TimeoutError):
                        MODULE.publish('3.0.15', 'a' * 40, 'Notes', readback_timeout=0.5)
                self.assertEqual(api.call_count, 4)
                self.assertEqual(sum(call.args[0] == '/releases' for call in api.call_args_list), 1)

    def test_notes_are_tag_bound_and_relative_links_resolve(self):
        sha='a' * 40
        refs=f"{'b' * 40}\trefs/tags/3.0.15\n{sha}\trefs/tags/3.0.15^{{}}"
        changelog='# Changelog\n\n## 3.0.15\n\nNotes [guide](../docs/guide.md)\n\n## 3.0.14\nOld'
        with patch.object(MODULE,'git',side_effect=[refs,sha,'version: "3.0.15"',changelog]):
            self.assertEqual(MODULE.notes_for('3.0.15',sha),'Notes [guide](https://github.com/alex-ander-is/ha-ops-addon/blob/3.0.15/docs/guide.md)')
        for values in ([refs,'c'*40], [refs,sha,'version: "3.0.14"'], [refs,sha,'version: "3.0.15"','# No notes']):
            with patch.object(MODULE,'git',side_effect=values),self.assertRaises(ValueError): MODULE.notes_for('3.0.15',sha)

    def test_missing_release_cannot_mark_tag_publication_green(self):
        spec=importlib.util.spec_from_file_location('publication', ROOT/'release-publication.py')
        publication=importlib.util.module_from_spec(spec);spec.loader.exec_module(publication)
        p=object.__new__(publication.Publication);p.private=Path('/not-created');p.state={'phase':'tag','ref':'refs/tags/3.0.15','sha':'a'*40}
        p.remaining=lambda:30
        p.poll=1
        def command(args, **kw):
            if args[1]=='release-ci.py':
                status.write_text(json.dumps({'status':'green','runs':[]}));return 0
            return 1
        import tempfile
        with tempfile.TemporaryDirectory() as tmp:
            p.private=Path(tmp);status=p.private/'ci-status.json'
            with patch.object(p,'command',side_effect=command),patch.object(p,'save') as save,patch.object(p,'reconcile',return_value=True):
                with self.assertRaisesRegex(publication.Blocked,'GitHub Release'):p.wait()
                self.assertNotIn('green',[c.args[0] for c in save.call_args_list])
