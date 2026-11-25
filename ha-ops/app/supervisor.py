import json
import os
import subprocess


def default_run_command(command):
    return subprocess.run(command, text=True, capture_output=True, check=False)


def call_supervisor(method, path, payload=None, run_command=default_run_command):
    token = os.environ.get("SUPERVISOR_TOKEN")
    if not token:
        raise RuntimeError("SUPERVISOR_TOKEN is not available")

    command = [
        "curl",
        "-sS",
        "--fail-with-body",
        "-X",
        method,
        "-H",
        f"Authorization: Bearer {token}",
        "-H",
        "Content-Type: application/json",
    ]
    if payload is not None:
        command.extend(["-d", json.dumps(payload)])
    command.append(f"http://supervisor{path}")

    result = run_command(command)
    if result.returncode != 0:
        raise RuntimeError(f"Supervisor API call failed for {path}:\n{result.stderr.strip() or result.stdout.strip()}")

    body = result.stdout.strip()
    if not body:
        return {}

    try:
        return json.loads(body)
    except json.JSONDecodeError:
        return {"raw": body}


def supervisor_ok(payload):
    if not isinstance(payload, dict):
        return False
    if payload.get("result") == "ok":
        return True
    return "data" in payload and "result" not in payload


def get_installed_addons(call_supervisor):
    payload = call_supervisor("GET", "/addons")
    addons = payload.get("data", {}).get("addons")
    if addons is None:
        addons = payload.get("addons", [])
    return addons


def get_addon_info(slug, call_supervisor):
    payload = call_supervisor("GET", f"/addons/{slug}/info")
    if "data" in payload:
        return payload["data"]
    return payload


def addon_action(slug, action, call_supervisor):
    payload = call_supervisor("POST", f"/addons/{slug}/{action}")
    if not supervisor_ok(payload):
        raise RuntimeError(f"App {slug} {action} failed: {payload}")


class CoreRestartReturnedError(RuntimeError):
    def __init__(self,status):
        self.status=status
        super().__init__('Supervisor returned a Core restart error; inspect recovery before resolving')


class HostRebootReturnedError(RuntimeError):
    def __init__(self,status):
        self.status=status
        super().__init__('Supervisor refused host reboot; this attempt remains consumed')


def restart_core_observed(run_command):
    status,value=observe_supervisor('POST','/core/restart',run_command=run_command,max_time=180)
    if status==200 and isinstance(value,dict) and value.get('result')=='ok':return
    if (400<=status<=599 and isinstance(value,dict) and value.get('result')=='error'
            and isinstance(value.get('error_key'),str) and value['error_key']):raise CoreRestartReturnedError(status)
    raise RuntimeError('Core restart response is not authoritative; outcome remains unknown')


class CoreLifecycleReturnedError(RuntimeError):
    def __init__(self,action,status):
        self.status=status
        super().__init__('Supervisor returned a Core '+action+' error; retain explicit recovery')


def storage_core_action(action,run_command):
    if action not in {'stop','start'}:raise ValueError('Exact storage Core action required')
    status,value=observe_supervisor('POST','/core/'+action,{'force':False} if action=='stop' else None,run_command,max_time=180)
    if status==200 and isinstance(value,dict) and value.get('result')=='ok':return
    if 400<=status<=599 and isinstance(value,dict) and value.get('result')=='error' and isinstance(value.get('error_key'),str):raise CoreLifecycleReturnedError(action,status)
    raise RuntimeError('Core '+action+' outcome is unknown; no automatic retry')


def observe_supervisor(method,path,payload=None,run_command=default_run_command,max_time=8):
    """Bounded typed observation; never changes generic mutation classification."""
    token=os.environ.get('SUPERVISOR_TOKEN')
    if not token:raise RuntimeError('Supervisor observation unavailable')
    command=['curl','-sS','--max-time',str(max_time),'--max-filesize','262144','-X',method,
             '-H',f'Authorization: Bearer {token}','-H','Content-Type: application/json',
             '--write-out','\n%{http_code}']
    if payload is not None:command+=['-d',json.dumps(payload)]
    result=run_command(command+['http://supervisor'+path])
    if result.returncode!=0:raise RuntimeError('Supervisor observation unavailable')
    body,sep,status=result.stdout.rpartition('\n')
    if not sep or not status.isdigit() or len(body.encode())>262144:raise RuntimeError('Invalid Supervisor observation')
    try:value=json.loads(body)
    except ValueError:value=body
    return int(status),value


def core_disposition(call_supervisor,observe):
    try:
        payload=call_supervisor('GET','/core/api/core/state')
        if isinstance(payload,dict) and payload.get('state')=='RUNNING' and 'result' not in payload:
            return 'running'
    except Exception:pass
    try:
        status,payload=observe('GET','/core/stats')
        if (status==400 and isinstance(payload,dict) and payload.get('result')=='error'
                and payload.get('error_key')=='homeassistant_not_running_error'):
            return 'stopped'
    except Exception:pass
    return 'unknown'


def core_stop(call_supervisor):
    payload = call_supervisor("POST", "/core/stop")
    if not supervisor_ok(payload):
        raise RuntimeError(f"Core stop failed: {payload}")


def core_start(call_supervisor):
    payload = call_supervisor("POST", "/core/start")
    if not supervisor_ok(payload):
        raise RuntimeError(f"Core start failed: {payload}")


def core_restart(call_supervisor):
    payload = call_supervisor("POST", "/core/restart")
    if not supervisor_ok(payload):
        raise RuntimeError(f"Core restart failed: {payload}")


def core_reload_yaml(call_supervisor):
    payload = call_supervisor("POST", "/core/api/services/homeassistant/reload_all", {})
    if not supervisor_ok(payload) and not isinstance(payload, list):
        raise RuntimeError(f"Core YAML reload failed: {payload}")


def core_reload_lovelace(call_supervisor):
    payload = call_supervisor("POST", "/core/api/services/lovelace/reload_resources", {})
    if not supervisor_ok(payload) and not isinstance(payload, list):
        raise RuntimeError(f"Lovelace reload failed: {payload}")


def core_reload_themes(call_supervisor):
    payload = call_supervisor("POST", "/core/api/services/frontend/reload_themes", {})
    if not supervisor_ok(payload) and not isinstance(payload, list):
        raise RuntimeError(f"Theme reload failed: {payload}")


def do_core_check(call_supervisor):
    payload = call_supervisor("POST", "/core/check")
    data = payload.get("data", {})
    if payload.get("result") == "ok" and data.get("result", "valid") == "valid":
        return
    raise RuntimeError(f"Home Assistant config check failed: {payload}")


def backup_mount_info(call_supervisor):
    payload = call_supervisor("GET", "/mounts")
    return payload.get("data", payload)


def default_backup_mount(backup_mount_info):
    try:
        return backup_mount_info().get("default_backup_mount")
    except Exception:
        return None


def create_ha_backup(name_prefix, backup_location, call_supervisor, release_now):
    payload = {"name": f"{name_prefix} {release_now()}"}
    payload["background"] = False
    if backup_location:
        payload["location"] = backup_location
    result = call_supervisor("POST", "/backups/new/full", payload)
    # As with the inventory endpoint, an explicit unsuccessful envelope must
    # not become a success merely because it happens to include backup data.
    if not isinstance(result, dict) or ("result" in result and result["result"] != "ok"):
        raise RuntimeError("Backup creation failed: Supervisor response is unavailable or invalid.")
    data = result.get("data", result)
    if not isinstance(data, dict):
        raise RuntimeError("Backup creation failed: Supervisor backup data is invalid.")
    slug = data.get("slug") or result.get("slug")
    if not isinstance(slug, str) or not slug.strip():
        raise RuntimeError(f"Backup creation did not return a slug: {result}")
    return slug


def backup_manager_info(call_supervisor):
    payload = call_supervisor("GET", "/backups/info")
    if not isinstance(payload, dict) or ("result" in payload and payload["result"] != "ok"):
        raise RuntimeError("Backup manager response is unavailable or invalid.")
    return payload.get("data", payload)


def mqtt_service(call_supervisor):
    payload = call_supervisor("GET", "/services/mqtt")
    if payload.get("result") == "error":
        message = payload.get("message") or payload
        raise RuntimeError(f"MQTT service is not available to HA Ops: {message}")
    return payload.get("data", payload)
