"""Home Assistant lifecycle policy adapter shared by native Apply/Restore."""
import policies


def default_homeassistant_manifest(options):
    target = {
        "id": "homeassistant",
        "type": "homeassistant",
        "source": options.get("apply_path", "homeassistant"),
        "delete": False,
        "allow_protected_storage": False,
    }
    target.update(policies.default_homeassistant_lifecycle_policy(options))
    return {
        "version": 1,
        "targets": [target],
    }
