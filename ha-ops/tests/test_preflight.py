"""Selected prerequisite checks use inert external probes; no VM/browser is opened."""
import importlib.util
import io
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location('check_env', ROOT / 'dev/check_env.py')
CHECK = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(CHECK)


class PreflightTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()
        os.chown(self.root, os.getuid(), os.getgid())

    def test_owned_root_readback_cleanup_and_primary_group(self):
        self.assertEqual(CHECK.temporary_root(self.root), self.root)
        self.assertEqual(list(self.root.iterdir()), [])
        with patch.object(CHECK.os, 'getgid', return_value=os.getgid() + 1):
            with self.assertRaisesRegex(CHECK.NotReady, 'primary GID'):
                CHECK.temporary_root(self.root)

    def test_symlink_non_directory_and_unwritable_roots_are_refused(self):
        link = self.root / 'link'
        link.symlink_to(self.root, target_is_directory=True)
        with self.assertRaisesRegex(CHECK.NotReady, 'symlink'):
            CHECK.temporary_root(link)
        file = self.root / 'file'
        file.write_text('external evidence')
        with self.assertRaises(CHECK.NotReady):
            CHECK.temporary_root(file)
        self.root.chmod(0o500)
        try:
            with self.assertRaises(CHECK.NotReady):
                CHECK.temporary_root(self.root)
        finally:
            self.root.chmod(0o700)
        self.assertEqual(file.read_text(), 'external evidence')

    def test_inherited_child_wrong_group_is_refused_and_owned_probe_removed(self):
        primary = os.getgid()
        with patch.object(CHECK.os, 'getgid', side_effect=[primary, primary + 1]):
            with self.assertRaisesRegex(CHECK.NotReady, 'inherited'):
                CHECK.temporary_root(self.root)
        self.assertEqual(list(self.root.iterdir()), [])

    def test_parent_replacement_refuses_and_cleans_only_original_probe(self):
        import shutil
        actual = CHECK.os.write
        moved = self.root.with_name(self.root.name + '-owned-old')
        self.addCleanup(lambda: shutil.rmtree(moved) if moved.exists() else None)
        def replace(descriptor, data):
            self.root.rename(moved)
            self.root.mkdir()
            (self.root / 'external-evidence').write_text('preserve')
            return actual(descriptor, data)
        with patch.object(CHECK.os, 'write', side_effect=replace):
            with self.assertRaisesRegex(CHECK.NotReady, 'parent changed'):
                CHECK.temporary_root(self.root)
        self.assertEqual(list(moved.iterdir()), [])
        self.assertEqual((self.root / 'external-evidence').read_text(), 'preserve')

    def test_nonsticky_writable_ancestor_refused_but_owned_sticky_route_allowed(self):
        parent = self.root / 'parent'
        parent.mkdir()
        child = parent / 'fixtures'
        child.mkdir()
        parent.chmod(0o777)
        with self.assertRaisesRegex(CHECK.NotReady, 'sticky protection'):
            CHECK.temporary_root(child)
        parent.chmod(0o1777)
        self.assertEqual(CHECK.temporary_root(child), child)
        parent.chmod(0o700)

    def test_malformed_fixture_shapes_keep_later_group_reporting(self):
        information = self.root / 'fixture.json'
        malformed = [[], None, 'scalar', 1, {}, {'root': None, 'baseUrl': 'http://127.0.0.1/', 'pid': 12},
                     {'root': str(self.root), 'baseUrl': [], 'pid': 12},
                     {'root': str(self.root), 'baseUrl': 'http://127.0.0.1/', 'pid': True}]
        for value in malformed:
            information.write_text(json.dumps(value))
            with self.subTest(value=value), patch.object(CHECK, 'python_ready', return_value='python'), patch.object(CHECK, 'require_tool', return_value='tool'), patch.object(CHECK, 'probe', return_value='node-vm-ready'), patch.object(CHECK, 'http_read') as network, patch('sys.stdout', new_callable=io.StringIO) as out, patch('sys.stderr', new_callable=io.StringIO) as err:
                self.assertEqual(CHECK.main(['--group', 'browser-fixture', '--group', 'python', '--tmp-root', str(self.root), '--fixture-info', str(information)]), 1)
                self.assertIn('browser-fixture: NOT READY', err.getvalue())
                self.assertIn('python: READY', out.getvalue())
                network.assert_not_called()


    def test_python_selection_has_no_external_probe(self):
        with patch.object(CHECK, 'python_ready', return_value='python'), patch.object(CHECK, 'probe') as probe:
            CHECK.check('python', self.root)
            probe.assert_not_called()

    def test_missing_and_wrong_dependency_versions(self):
        with patch.object(CHECK.importlib.metadata, 'version', side_effect=CHECK.importlib.metadata.PackageNotFoundError):
            with self.assertRaisesRegex(CHECK.NotReady, 'missing'):
                CHECK.python_ready()
        with patch.object(CHECK.importlib.metadata, 'version', return_value='0'), patch.object(CHECK.importlib, 'import_module'):
            with self.assertRaisesRegex(CHECK.NotReady, 'needs'):
                CHECK.python_ready()

    def test_node_and_linux_dispatch_are_selected_only(self):
        with patch.object(CHECK, 'python_ready', return_value='python'), patch.object(CHECK, 'require_tool', return_value='tool'), patch.object(CHECK, 'probe', return_value='node-vm-ready') as probe, patch.object(CHECK.sys, 'platform', 'darwin'):
            CHECK.check('node', self.root)
            with self.assertRaisesRegex(CHECK.NotReady, 'prepared native Linux'):
                CHECK.check('linux-node', self.root)
            self.assertEqual(probe.call_count, 2)
        with patch.object(CHECK.shutil, 'which', return_value=None):
            with self.assertRaisesRegex(CHECK.NotReady, 'node is missing'):
                CHECK.require_tool('node', ['--version'])

    def test_multiple_explicit_groups_report_independently_and_empty_is_invalid(self):
        with patch.object(CHECK, 'check', side_effect=[CHECK.NotReady('missing Node'), 'healthy']), patch('sys.stdout', new_callable=io.StringIO) as out, patch('sys.stderr', new_callable=io.StringIO) as err:
            self.assertEqual(CHECK.main(['--group', 'node', '--group', 'python', '--tmp-root', str(self.root)]), 1)
            self.assertIn('python: READY', out.getvalue())
            self.assertIn('node: NOT READY', err.getvalue())
            self.assertIn('TMPDIR=' + str(self.root), out.getvalue())
        with patch('sys.stderr', new_callable=io.StringIO), self.assertRaises(SystemExit):
            CHECK.main([])

    def test_browser_refuses_unknown_context_before_network_or_cleanup(self):
        with patch.object(CHECK, 'http_read') as network:
            with self.assertRaises(CHECK.NotReady):
                CHECK.browser_ready(None)
            information = self.root / 'fixture.json'
            information.write_text(json.dumps({'pid': os.getpid(), 'root': str(self.root), 'baseUrl': 'https://example.invalid/'}))
            with self.assertRaises(CHECK.NotReady):
                CHECK.browser_ready(information)
            network.assert_not_called()

    def test_browser_owned_process_listener_and_ingress_dispatch_are_inert(self):
        pid, port = os.getpid(), 19191
        information = self.root / 'fixture.json'
        information.write_text(json.dumps({'pid': pid, 'root': str(self.root),
            'baseUrl': 'http://127.0.0.1:' + str(port) + '/api/hassio_ingress/local-ha-ops/'}))
        command = str(os.getuid()) + ' python3 ' + str(ROOT / 'ha-ops/dev_harness.py') + ' --root ' + str(self.root) + ' --port 0 --print-json'
        listener = 'p' + str(pid) + '\nn127.0.0.1:' + str(port)
        with patch.object(CHECK, 'probe', side_effect=[command, listener]) as commands, patch.object(CHECK, 'http_read', side_effect=[b'{}', b'javascript']) as network:
            self.assertIn('rendered Shared MCP proof still required', CHECK.browser_ready(information))
            self.assertEqual(commands.call_args_list[1].args[0][:2], ['lsof', '-nP'])
            self.assertTrue(network.call_args_list[0].args[0].endswith('/api/v1/state'))
            self.assertTrue(network.call_args_list[1].args[0].endswith('/assets/ha-ops.js'))
        with patch.object(CHECK, 'probe', side_effect=[command, 'p999\nn127.0.0.1:' + str(port)]), patch.object(CHECK, 'http_read') as network:
            with self.assertRaisesRegex(CHECK.NotReady, 'listener'):
                CHECK.browser_ready(information)
            network.assert_not_called()
        with self.assertRaisesRegex(CHECK.NotReady, 'redirected'):
            CHECK.NoRedirect().redirect_request(None)

    def test_subprocess_timeout_and_failed_node_vm_are_not_ready(self):
        with patch.object(CHECK.subprocess, 'run', side_effect=CHECK.subprocess.TimeoutExpired('node', 5)):
            with self.assertRaisesRegex(CHECK.NotReady, 'bounded command'):
                CHECK.probe(['node', '--version'])
        with patch.object(CHECK, 'python_ready', return_value='python'), patch.object(CHECK, 'require_tool', return_value='node'), patch.object(CHECK, 'probe', return_value='malformed'):
            with self.assertRaisesRegex(CHECK.NotReady, 'VM execution'):
                CHECK.check('node', self.root)


    def test_lab_requires_exact_identity_and_labels_listener_only(self):
        with patch.object(CHECK, 'probe', side_effect=['other VM', 'running']), patch.object(CHECK, 'http_read') as network:
            with self.assertRaises(CHECK.NotReady):
                CHECK.lab_ready()
            network.assert_not_called()
        with patch.object(CHECK, 'probe', side_effect=[CHECK.LAB_UUID + ' started HA Ops Lab', 'started']), patch.object(CHECK, 'http_read', return_value=b'Core'):
            self.assertIn('App/version remains unqualified', CHECK.lab_ready())
