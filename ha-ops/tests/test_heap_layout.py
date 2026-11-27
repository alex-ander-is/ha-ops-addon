"""Regressions for Home Assistant's root heap file layout."""

import sys
import tempfile
import unittest
from pathlib import Path


APP = Path(__file__).resolve().parents[1] / "app"
sys.path.insert(0, str(APP))
import state  # noqa: E402


class HeapLayoutTests(unittest.TestCase):


    def test_retired_preference_never_returns_from_persisted_state(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "state.json"
            path.write_text('{"homeassistant_organizer_enabled": true, "last_status": "success"}')
            self.assertNotIn("homeassistant_organizer_enabled", state.read_state(path))
            self.assertNotIn("homeassistant_organizer_enabled", state.read_state(path, hydrate_diffs=False))
            state.write_state(path, {"last_message": "updated"})
            self.assertNotIn("homeassistant_organizer_enabled", path.read_text())


if __name__ == "__main__":
    unittest.main()
