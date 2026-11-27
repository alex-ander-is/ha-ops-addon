"""Shared backup inventory/capacity policy retained by native Apply and registry tools."""
import copy
import io
import json
import tempfile
import unittest
import uuid
from email.message import Message
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest.mock import Mock, patch

import pytest

import test_server


def backup_fixture(**updates):
    return {"slug": "candidate", "type": "full", "date": (datetime.now(timezone.utc) - timedelta(days=2)).isoformat(),
            "locations": ["nas"], **updates}


def invalid_backup_inventories():
    """Each malformed family must stay ineligible alone and beside valid backups."""
    entries = {
        "empty entry": {}, "null entry": None, "array entry": [], "text entry": "backup",
        "missing identity": {key: value for key, value in backup_fixture().items() if key != "slug"},
        "empty identity": backup_fixture(slug=""), "non-string identity": backup_fixture(slug=1),
        "unknown type": backup_fixture(type="unknown"), "null type": backup_fixture(type=None),
        "unclassified partial": backup_fixture(type="partial"),
        "null content": backup_fixture(content=None), "array content": backup_fixture(content=[]),
        "string content flag": backup_fixture(content={"homeassistant": "false"}),
        "number content flag": backup_fixture(content={"homeassistant": 1}),
        "contradictory full content": backup_fixture(content={"homeassistant": False}),
        "invalid date": backup_fixture(date="invalid"), "null date": backup_fixture(date=None),
        "number date": backup_fixture(date=123), "naive date": backup_fixture(date="2026-09-01T12:00:00"),
        "missing location": {key: value for key, value in backup_fixture().items() if key != "locations"},
        "empty locations": backup_fixture(locations=[]), "empty location map": backup_fixture(locations={}),
        "zero locations": backup_fixture(locations=0), "negative locations": backup_fixture(locations=-1),
        "boolean locations": backup_fixture(locations=True), "float locations": backup_fixture(locations=1.5),
        "null locations": backup_fixture(locations=None), "string locations": backup_fixture(locations="nas"),
        "empty location member": backup_fixture(locations=[""]),
        "whitespace location member": backup_fixture(locations=[" "]),
        "number location member": backup_fixture(locations=[1]),
        "object location member": backup_fixture(locations=[{}]),
        "duplicate locations": backup_fixture(locations=["nas", "nas"]),
        "invalid map key": backup_fixture(locations={"": {}}),
        "invalid map metadata": backup_fixture(locations={"nas": None}),
        "empty legacy location": {**backup_fixture(), "locations": ["nas"], "location": ""},
        "empty legacy singleton": {key: value for key, value in backup_fixture(location="").items() if key != "locations"},
        "boolean legacy location": backup_fixture(location=False),
        "contradictory locations": backup_fixture(location="other"),
        "contradictory local location": backup_fixture(location=None),
        "contradictory count": backup_fixture(locations=0, location=None),
        "contradictory map": backup_fixture(locations={"nas": {}}, location="other"),
        "fresh without storage": backup_fixture(date=datetime.now(timezone.utc).isoformat(), locations=[]),
    }
    for name, entry in entries.items():
        yield name, {"backups": [entry]}
        for age, date in (("old", (datetime.now(timezone.utc) - timedelta(days=2)).isoformat()),
                          ("fresh", datetime.now(timezone.utc).isoformat())):
            valid = backup_fixture(slug="valid", date=date)
            yield f"{name} after {age}", {"backups": [valid, entry]}
            yield f"{name} before {age}", {"backups": [entry, valid]}
    for name, response in (
        ("missing list", {}), ("null response", None), ("array response", []),
        ("null list", {"backups": None}), ("mapping list", {"backups": {}}),
        ("duplicate identity", {"backups": [backup_fixture(), backup_fixture(date=datetime.now(timezone.utc).isoformat())]}),
    ):
        yield name, response


def invalid_backup_responses():
    for result in ("error", "unknown", None, False, 0, []):
        yield {"result": result, "data": {"backups": []}}
        yield {"result": result, "backups": []}


def invalid_apply_backup_inventories():
    # Policy tests exhaust every ordering. Exercise every singleton family
    # and the original six mixed-inventory counterexamples through real Apply.
    mixed_cases = {f"{case} {order} old" for case in ("invalid date", "fresh without storage", "empty entry")
                   for order in ("before", "after")}
    for name, response in invalid_backup_inventories():
        if (" after " in name or " before " in name) and name not in mixed_cases:
            continue
        yield name, response


def ambiguous_created_backup_inventories():
    fresh = backup_fixture(slug="created", date=datetime.now(timezone.utc).isoformat(), locations=[None])
    conflicts = {
        "duplicate slug": dict(fresh),
        "duplicate slug without storage": {**fresh, "locations": []},
        "duplicate slug with stale date": backup_fixture(slug="created"),
        "duplicate slug with invalid date": {**fresh, "date": "invalid"},
        "duplicate fallback identity": {key: value for key, value in {**fresh, "id": "created"}.items() if key != "slug"},
        "crossed identity aliases": {**fresh, "slug": "other", "id": "created"},
        "invalid unrelated entry": {**fresh, "slug": "other", "locations": []},
    }
    for name, conflict in conflicts.items():
        for order, entries in (("before", [conflict, fresh]), ("after", [fresh, conflict])):
            yield f"{name} {order}", {"backups": entries}












class BackupPolicyTests(unittest.TestCase):
    def test_identity_alias_collisions_fail_in_both_phases_and_orders(self):
        s = self.server()
        import backups
        # Exercise id-id, slug-id, id-slug, and slug-slug overlap even
        # when the preferred slug would otherwise make rows look distinct.
        for left_key in ("slug", "id"):
            for right_key in ("slug", "id"):
                left = backup_fixture(slug="created", id="left-id", date=datetime.now(timezone.utc).isoformat())
                right = backup_fixture(slug="other", id="right-id")
                left[left_key] = right[right_key] = "collision"
                for entries in ([left, right], [right, left]):
                    for create in (False, True):
                        with self.subTest(left=left_key, right=right_key, entries=entries, create=create):
                            response = {"backups": entries}
                            s.backup_manager_info = Mock(side_effect=[{"backups": []}, response]) if create else Mock(return_value=response)
                            s.default_backup_mount = Mock(return_value="nas")
                            s.create_ha_backup = Mock(return_value=left["slug"])
                            with self.assertRaises(RuntimeError) as caught:
                                s.ensure_fresh_system_backup({"create_ha_backup": create}, [])
                            self.assertNotIsInstance(caught.exception, backups.FreshBackupRequired)
                            self.assertIn("duplicate identities", str(caught.exception))

    def test_malformed_non_system_rows_cannot_be_discarded_in_either_phase(self):
        s = self.server()
        import backups
        fresh = backup_fixture(slug="created", date=datetime.now(timezone.utc).isoformat())
        for malformed in ({"date": "invalid"}, {"locations": []}, {"id": False}):
            unrelated = backup_fixture(slug="unrelated", type="partial", content={"homeassistant": False}, **malformed)
            for entries in ([fresh, unrelated], [unrelated, fresh]):
                for create in (False, True):
                    with self.subTest(malformed=malformed, entries=entries, create=create):
                        response = {"backups": entries}
                        s.backup_manager_info = Mock(side_effect=[{"backups": []}, response]) if create else Mock(return_value=response)
                        s.default_backup_mount = Mock(return_value="nas")
                        s.create_ha_backup = Mock(return_value="created")
                        with self.assertRaises(RuntimeError) as caught:
                            s.ensure_fresh_system_backup({"create_ha_backup": create}, [])
                        self.assertNotIsInstance(caught.exception, backups.FreshBackupRequired)

    def test_post_creation_error_envelopes_cannot_hide_behind_valid_inventory(self):
        s = self.server()
        import backups
        import supervisor
        fresh = backup_fixture(slug="created", date=datetime.now(timezone.utc).isoformat())
        for result in ("error", "unknown", None, False, 0, []):
            for wrapped in (False, True):
                with self.subTest(result=result, wrapped=wrapped):
                    inventory = {"backups": [fresh]}
                    response = {"result": result, **({"data": inventory} if wrapped else inventory)}
                    supervisor_call = Mock(side_effect=[{"result": "ok", "data": {"backups": []}}, response])
                    s.backup_manager_info = lambda: supervisor.backup_manager_info(supervisor_call)
                    s.default_backup_mount = Mock(return_value="nas")
                    s.create_ha_backup = Mock(return_value="created")
                    details = []
                    with self.assertRaises(RuntimeError) as caught:
                        s.ensure_fresh_system_backup({"create_ha_backup": True}, details)
                    self.assertNotIsInstance(caught.exception, backups.FreshBackupRequired)
                    self.assertNotIn("Created fresh system backup:", "\n".join(details))
                    self.assertEqual(supervisor_call.call_count, 2)

    def test_created_id_only_and_equal_identity_aliases_preserve_local_storage(self):
        s = self.server()
        for identity in ({"id": "created"}, {"slug": "created", "id": "created"}):
            for location in ({"location": None}, {"locations": [None]}):
                with self.subTest(identity=identity, location=location):
                    fresh = {"type": "full", "date": datetime.now(timezone.utc).isoformat(), **identity, **location}
                    s.backup_manager_info = Mock(side_effect=[{"backups": []}, {"backups": [fresh]}])
                    s.default_backup_mount = Mock(return_value="nas")
                    s.create_ha_backup = Mock(return_value="created")
                    self.assertEqual(s.ensure_fresh_system_backup({"create_ha_backup": True}, []), "created")

    def test_create_backup_rejects_unsuccessful_or_invalid_response_with_slug(self):
        test_server.load_server()
        import supervisor
        for result in ("error", "unknown", None, False, 0, []):
            for data in ({"data": {"slug": "existing"}}, {"slug": "existing"}):
                with self.subTest(result=result, data=data):
                    with self.assertRaisesRegex(RuntimeError, "Backup creation failed"):
                        supervisor.create_ha_backup("ha-ops", None, Mock(return_value={"result": result, **data}), lambda: "now")
        for response in (None, [], {"result": "ok", "data": []}, {"data": None},
                         {"data": {"slug": True}}, {"data": {"slug": " "}}, {"data": {}}):
            with self.subTest(response=response):
                with self.assertRaises(RuntimeError):
                    supervisor.create_ha_backup("ha-ops", None, Mock(return_value=response), lambda: "now")

    def test_create_backup_preserves_supported_success_envelopes(self):
        test_server.load_server()
        import supervisor
        for response in ({"result": "ok", "data": {"slug": "created"}},
                         {"data": {"slug": "created"}}, {"slug": "created"}):
            with self.subTest(response=response):
                self.assertEqual(supervisor.create_ha_backup("ha-ops", None, Mock(return_value=response), lambda: "now"), "created")

    def test_created_backup_obeys_configured_freshness_limit(self):
        s = self.server()
        import backups
        for max_age in (2, 72):
            for age_seconds in (max_age * 3600 - 1, max_age * 3600, max_age * 3600 + 1):
                with self.subTest(max_age=max_age, age_seconds=age_seconds):
                    # First inventory has no backup, forcing creation. Freeze
                    # its age to exercise the same inclusive limit as status.
                    s.backup_manager_info = Mock(side_effect=[{"backups": []}, {"backups": [backup_fixture(slug="created")]}])
                    s.default_backup_mount = Mock(return_value="nas")
                    s.create_ha_backup = Mock(return_value="created")
                    details = []
                    with patch.object(backups, "backup_age_seconds", return_value=age_seconds):
                        options = {"create_ha_backup": True, "backup_max_age_hours": max_age}
                        if age_seconds <= max_age * 3600:
                            self.assertEqual(s.ensure_fresh_system_backup(options, details), "created")
                            self.assertIn("Created fresh system backup:", "\n".join(details))
                        else:
                            with self.assertRaisesRegex(RuntimeError, f"older than {max_age} hour") as caught:
                                s.ensure_fresh_system_backup(options, details)
                            self.assertNotIsInstance(caught.exception, backups.FreshBackupRequired)
                            self.assertNotIn("Created fresh system backup:", "\n".join(details))

    def server(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        server = test_server.load_server()
        test_server.ServerTests().configure_paths(server, Path(temp.name))
        return server

    def test_entire_inventory_must_be_classified_before_missing_or_stale(self):
        s = self.server()
        import backups
        for name, response in invalid_backup_inventories():
            with self.subTest(case=name):
                s.backup_manager_info = Mock(return_value=response)
                status = s.latest_system_backup_status({})
                self.assertFalse(status["available"])
                self.assertIsNone(status.get("refusal_reason"))
                with self.assertRaises(RuntimeError) as caught:
                    s.ensure_fresh_system_backup({"create_ha_backup": False}, [])
                self.assertNotIsInstance(caught.exception, backups.FreshBackupRequired)

    def test_backup_response_envelopes_preserve_success_and_reject_errors(self):
        s = self.server()
        import backups
        import supervisor
        for response in invalid_backup_responses():
            with self.subTest(response=response):
                s.backup_manager_info = lambda: supervisor.backup_manager_info(Mock(return_value=response))
                with self.assertRaises(RuntimeError) as caught:
                    s.ensure_fresh_system_backup({"create_ha_backup": False}, [])
                self.assertNotIsInstance(caught.exception, backups.FreshBackupRequired)
        for response in ({"backups": []}, {"data": {"backups": []}}, {"result": "ok", "data": {"backups": []}}):
            with self.subTest(response=response):
                s.backup_manager_info = lambda: supervisor.backup_manager_info(Mock(return_value=response))
                with self.assertRaises(backups.FreshBackupRequired):
                    s.ensure_fresh_system_backup({"create_ha_backup": False}, [])

    def test_supported_location_and_system_backup_shapes_keep_freshness_semantics(self):
        s = self.server()
        import backups
        locations = [
            {"location": None}, {"location": "nas"}, {"locations": [None]},
            {"locations": ["nas"]}, {"locations": [None, "nas"], "location": None},
            {"locations": ["nas", None], "location": "nas"},
            {"locations": {"nas": {}}}, {"locations": {".local": {}}, "location": None},
            {"locations": 1}, {"locations": 2, "location": "nas"},
        ]
        types = [
            {"type": "full"}, {"type": "FULL"}, {"type": "automatic"}, {"type": "auto"},
            {"type": "partial", "content": {"homeassistant": True}},
            {"content": {"homeassistant": True}},
        ]
        for location in locations:
            for backup_type in types:
                for stale in (False, True):
                    with self.subTest(location=location, backup_type=backup_type, stale=stale):
                        entry = {"id": "supported", "date": (datetime.now(timezone.utc) - timedelta(hours=48 if stale else 1)).isoformat(),
                                 **backup_type, **location}
                        s.backup_manager_info = Mock(return_value={"backups": [entry]})
                        if stale:
                            with self.assertRaises(backups.FreshBackupRequired):
                                s.ensure_fresh_system_backup({"create_ha_backup": False}, [])
                        else:
                            self.assertEqual(s.ensure_fresh_system_backup({"create_ha_backup": False}, []), "supported")

    def test_verified_non_system_inventory_is_missing(self):
        s = self.server()
        import backups
        for entries in ([], [backup_fixture(type="partial", content={"homeassistant": False})]):
            with self.subTest(entries=entries):
                s.backup_manager_info = Mock(return_value={"backups": entries})
                self.assertEqual(s.latest_system_backup_status({})["refusal_reason"], "missing")
                with self.assertRaises(backups.FreshBackupRequired):
                    s.ensure_fresh_system_backup({"create_ha_backup": False}, [])

    def test_disabled_location_requirement_allows_missing_storage_but_not_malformed_metadata(self):
        s = self.server()
        import backups
        for location in ({}, {"locations": []}, {"locations": {}}, {"locations": 0}):
            with self.subTest(location=location):
                entry = {key: value for key, value in backup_fixture().items() if key != "locations"}
                s.backup_manager_info = Mock(return_value={"backups": [{**entry, **location}]})
                with self.assertRaises(backups.FreshBackupRequired):
                    s.ensure_fresh_system_backup({"create_ha_backup": False, "backup_require_location": False}, [])
        for location in ({"locations": [False]}, {"location": ""}):
            with self.subTest(location=location):
                s.backup_manager_info = Mock(return_value={"backups": [backup_fixture(**location)]})
                with self.assertRaises(RuntimeError) as caught:
                    s.ensure_fresh_system_backup({"create_ha_backup": False, "backup_require_location": False}, [])
                self.assertNotIsInstance(caught.exception, backups.FreshBackupRequired)

    def test_creation_recovers_from_missing_stale_or_unavailable_inventory(self):
        s = self.server()
        for initial in ({"backups": []}, {"backups": [backup_fixture()]}, {"backups": [{}]}, RuntimeError("offline")):
            for require_location in (True, False):
                with self.subTest(initial=initial, require_location=require_location):
                    fresh = backup_fixture(slug="created", date=datetime.now(timezone.utc).isoformat(), locations=[None])
                    s.backup_manager_info = Mock(side_effect=[initial, {"backups": [fresh]}])
                    s.default_backup_mount = Mock(return_value="nas")
                    s.create_ha_backup = Mock(return_value="created")
                    self.assertEqual(s.ensure_fresh_system_backup({"create_ha_backup": True, "backup_require_location": require_location}, []), "created")
                    s.create_ha_backup.assert_called_once_with("ha-ops", backup_location="nas" if require_location else None)

    def test_created_backup_metadata_uses_the_same_validation_without_granting_bypass(self):
        s = self.server()
        import backups
        for name, response in invalid_backup_inventories():
            entries = response.get("backups") if isinstance(response, dict) else None
            if not isinstance(entries, list) or len(entries) != 1 or not isinstance(entries[0], dict) or entries[0].get("slug") != "candidate":
                continue
            with self.subTest(case=name):
                s.backup_manager_info = Mock(side_effect=[{"backups": []}, response])
                s.default_backup_mount = Mock(return_value="nas")
                s.create_ha_backup = Mock(return_value="candidate")
                with self.assertRaises(RuntimeError) as caught:
                    s.ensure_fresh_system_backup({"create_ha_backup": True}, [])
                self.assertNotIsInstance(caught.exception, backups.FreshBackupRequired)

    def test_entire_post_creation_inventory_uses_the_strict_classifier(self):
        s = self.server()
        import backups
        fresh = backup_fixture(slug="created", date=datetime.now(timezone.utc).isoformat(), locations=[None])
        cases = list(ambiguous_created_backup_inventories())
        for name, response in invalid_backup_inventories():
            entries = response.get("backups") if isinstance(response, dict) else None
            if isinstance(entries, list):
                cases.extend([(f"{name}, created first", {"backups": [fresh, *entries]}),
                              (f"{name}, created last", {"backups": [*entries, fresh]})])
            else:
                cases.append((name, response))
        for name, response in cases:
            with self.subTest(case=name):
                s.backup_manager_info = Mock(side_effect=[{"backups": []}, response])
                s.default_backup_mount = Mock(return_value="nas")
                s.create_ha_backup = Mock(return_value="created")
                details = []
                with self.assertRaisesRegex(RuntimeError, "inventory is invalid") as caught:
                    s.ensure_fresh_system_backup({"create_ha_backup": True}, details)
                self.assertNotIsInstance(caught.exception, backups.FreshBackupRequired)
                self.assertNotIn("Created fresh system backup:", "\n".join(details))

    def test_initial_inventory_rejects_ambiguous_created_identities(self):
        s = self.server()
        for name, response in ambiguous_created_backup_inventories():
            with self.subTest(case=name):
                s.backup_manager_info = Mock(return_value=response)
                status = s.latest_system_backup_status({})
                self.assertFalse(status["available"])
                self.assertIsNone(status["refusal_reason"])

    def test_post_creation_selection_requires_the_returned_backup_to_be_eligible(self):
        s = self.server()
        import backups
        fresh = backup_fixture(slug="created", id="created", date=datetime.now(timezone.utc).isoformat(), locations=[None])
        other = {**fresh, "slug": "other", "id": "other-id"}
        cases = [
            ("fresh", fresh, None),
            ("stale", {**fresh, "date": backup_fixture()["date"]}, "older than"),
            ("non-system", {**fresh, "type": "partial", "content": {"homeassistant": False}}, "does not contain"),
            ("missing", None, "not visible"),
        ]
        for name, created, error in cases:
            for first in (True, False):
                with self.subTest(case=name, created_first=first):
                    entries = ([created, other] if first else [other, created]) if created else [other]
                    s.backup_manager_info = Mock(side_effect=[{"backups": []}, {"backups": entries}])
                    s.default_backup_mount = Mock(return_value="nas")
                    s.create_ha_backup = Mock(return_value="created")
                    if error:
                        with self.assertRaisesRegex(RuntimeError, error) as caught:
                            s.ensure_fresh_system_backup({"create_ha_backup": True}, [])
                        self.assertNotIsInstance(caught.exception, backups.FreshBackupRequired)
                    else:
                        self.assertEqual(s.ensure_fresh_system_backup({"create_ha_backup": True}, []), "created")

    def test_disabled_backup_policy_does_not_query_inventory(self):
        s = self.server()
        s.backup_manager_info = Mock(side_effect=AssertionError("unexpected backup query"))
        self.assertIsNone(s.ensure_fresh_system_backup({"require_fresh_backup": False}, []))
        s.backup_manager_info.assert_not_called()

    def test_only_completed_missing_or_stale_policy_refusal_is_typed(self):
        s = self.server()
        import backups
        for available in (True, False):
            for create in (False, True):
                with self.subTest(available=available, create=create):
                    s.latest_system_backup_status = lambda options: {"available": available, "refusal_reason": "missing", "stale": True, "max_age_hours": 24, "message": "missing"}
                    s.default_backup_mount = lambda: None
                    expected = backups.FreshBackupRequired if available and not create else RuntimeError
                    with self.assertRaises(expected) as caught:
                        s.ensure_fresh_system_backup({"create_ha_backup": create}, [])
                    self.assertEqual(isinstance(caught.exception, backups.FreshBackupRequired), available and not create)

    def test_actual_backup_status_classifies_missing_stale_location_and_unknown(self):
        from datetime import datetime, timedelta, timezone
        s = self.server()
        import backups
        now = datetime.now(timezone.utc)
        cases = [
            ({"backups": []}, True),
            ({"backups": [{"slug": "old", "type": "full", "date": (now - timedelta(days=2)).isoformat(), "locations": ["nas"]}]}, True),
            ({"backups": [{"slug": "bad", "type": "full", "date": now.isoformat(), "locations": []}]}, False),
            ({"backups": [{"slug": "bad", "type": "full", "date": "invalid", "locations": ["nas"]}]}, False),
            ({}, False),
            (RuntimeError("backup API unavailable"), False),
        ]
        for response, eligible in cases:
            with self.subTest(response=response):
                s.backup_manager_info = Mock(side_effect=response) if isinstance(response, Exception) else Mock(return_value=response)
                with self.assertRaises(RuntimeError) as caught:
                    s.ensure_fresh_system_backup({"create_ha_backup": False}, [])
                self.assertEqual(isinstance(caught.exception, backups.FreshBackupRequired), eligible)

    def test_creation_and_post_creation_failures_never_grant_bypass(self):
        s = self.server()
        import backups
        for stage in ("location", "create", "post_query", "not_visible", "no_date", "no_location"):
            with self.subTest(stage=stage):
                s.latest_system_backup_status = lambda options: {"available": True, "refusal_reason": "missing", "stale": True, "max_age_hours": 24, "message": "missing"}
                s.default_backup_mount = lambda: None if stage == "location" else "nas"
                s.create_ha_backup = Mock(side_effect=RuntimeError("create failed")) if stage == "create" else Mock(return_value="created")
                backup = {"slug": "created", "type": "full", "date": "2026-10-01T00:00:00Z", "locations": ["nas"]}
                if stage == "no_date": backup["date"] = None
                if stage == "no_location": backup["locations"] = []
                s.backup_manager_info = Mock(side_effect=RuntimeError("post query failed")) if stage == "post_query" else Mock(return_value={"backups": [] if stage == "not_visible" else [backup]})
                with self.assertRaises(RuntimeError) as caught:
                    s.ensure_fresh_system_backup({"create_ha_backup": True}, [])
                self.assertNotIsInstance(caught.exception, backups.FreshBackupRequired)

    def test_stale_valid_backup_does_not_hide_invalid_system_backup_metadata(self):
        from datetime import datetime, timedelta, timezone
        s = self.server()
        import backups
        now = datetime.now(timezone.utc)
        old = {"slug": "old", "type": "full", "date": (now - timedelta(days=2)).isoformat(), "locations": ["nas"]}
        for invalid in (
            {"slug": "unknown-age", "type": "full", "date": "invalid", "locations": ["nas"]},
            {"slug": "new-without-location", "type": "full", "date": now.isoformat(), "locations": []},
        ):
            with self.subTest(invalid=invalid):
                s.backup_manager_info = Mock(return_value={"backups": [old, invalid]})
                with self.assertRaises(RuntimeError) as caught:
                    s.ensure_fresh_system_backup({"create_ha_backup": False}, [])
                self.assertNotIsInstance(caught.exception, backups.FreshBackupRequired)
