#!/usr/bin/env python3
"""Local, profile-scoped Linux runner for disposable HA Ops fixtures."""

import argparse
import hashlib
import io
import json
import os
from pathlib import Path
import platform
import re
import shutil
import stat
import subprocess
import tarfile
import importlib.util
import uuid


ROOT = Path(__file__).resolve().parents[2]
from fixture_cleanup import OwnedDirectory

HERE = Path(__file__).resolve().parent
PROFILE = "ha-ops-dev"


def configured_local():
    """Reuse the named profile's existing host share across Git worktrees."""
    config = Path.home() / ".colima" / PROFILE / "colima.yaml"
    if config.is_file():
        mounts = re.findall(r"^  - location: (.+)$", config.read_text(), re.MULTILINE)
        if len(mounts) != 1:
            raise RuntimeError("Expected exactly one host share for the existing HA Ops Colima profile")
        return Path(mounts[0]).expanduser()
    return HERE / ".local"


LOCAL = configured_local()
RUNS = LOCAL / "runs"
CPU = 8
MEMORY_GIB = 8
DISK_GIB = 12
ROOT_DISK_GIB = 8
GIB = 1024 ** 3
HOST_RESERVE = 8 * GIB
SETUP_HEADROOM = 2 * GIB
RUN_HEADROOM = 2 * GIB
VM_RESERVE_KIB = 2 * 1024 * 1024
SOCKET = Path.home() / ".colima" / PROFILE / "docker.sock"
ENDPOINT = "unix://" + str(SOCKET)
BUILD_INPUTS = {
    "Dockerfile": HERE / "Dockerfile",
    "toolchain.json": HERE / "toolchain.json",
    "requirements-dev.txt": ROOT / "requirements-dev.txt",
}
TOOLCHAIN = {}
_guard_spec = importlib.util.spec_from_file_location("ha_ops_test_guard", ROOT / "dev/test_runner.py")
guard = importlib.util.module_from_spec(_guard_spec)
_guard_spec.loader.exec_module(guard)
DIAGNOSTICS = LOCAL / "diagnostics"



class Refused(RuntimeError):
    pass


class EndpointUnavailable(Refused):
    """The named local socket exists in no usable running engine."""


def invoke(args, *, env=None, input=None, timeout=180, check=True):
    result = subprocess.run(args, env=env, input=input, capture_output=True, timeout=timeout)
    if check and result.returncode:
        raise Refused(f"{' '.join(args[:3])} failed: {result.stderr.decode(errors='replace').strip()}")
    return result




def no_symlinks(path):
    path = Path(os.path.abspath(path))
    for component in (path, *path.parents):
        if component.is_symlink():
            raise Refused(f"Symlink path component: {component}")
    if any(char in str(path) for char in (",", "\n", "\r")):
        raise Refused("Path contains a Docker mount separator")
    return path


def capacity(path, required):
    free = shutil.disk_usage(path).free
    if free < required:
        raise Refused(f"Insufficient host space: {free // GIB} GiB free, {required // GIB} GiB required")
    return free


def colima(*args, timeout=600):
    environment = os.environ.copy()
    for name in ("COLIMA_HOME", "COLIMA_PROFILE", "LIMA_HOME"):
        environment.pop(name, None)
    return invoke(["colima", *args], env=environment, timeout=timeout).stdout


def guest(*args):
    return colima("ssh", "--profile", PROFILE, "--", *args, timeout=60)


def docker_env():
    env = os.environ.copy()
    for name in ("DOCKER_HOST", "DOCKER_CONTEXT", "DOCKER_TLS_VERIFY", "DOCKER_CERT_PATH",
                 "BUILDX_BUILDER", "DOCKER_DEFAULT_PLATFORM"):
        env.pop(name, None)
    env["DOCKER_CONFIG"] = str(LOCAL / "docker-cli")
    return env


def active_context():
    environment = os.environ.copy()
    for name in ("DOCKER_HOST", "DOCKER_CONTEXT"):
        environment.pop(name, None)
    return invoke(["docker", "context", "show"], env=environment).stdout.strip()


def docker(*args, input=None, timeout=600, check=True):
    if args and args[0] in {"logs", "wait"}:
        code, path = guard.supervise(["docker", "--host", ENDPOINT, *args], env=docker_env(),
                                     timeout=min(timeout, 10) if args[0] == "logs" else timeout, artifact_root=DIAGNOSTICS,
                                     metadata={"kind": "docker_" + args[0], "_console": False})
        manifest = json.loads((path / "manifest.json").read_text())
        result = subprocess.CompletedProcess(args, manifest.get("raw_returncode"), (path / "stdout.log").read_bytes(),
                                             (path / "stderr.log").read_bytes())
        result.supervisor_exit_code = code
        result.watchdog_reason = manifest.get("reason")
        result.evidence_path = str(path)
        if code and check:
            raise Refused("Bounded Docker " + args[0] + " failed; evidence=" + str(path))
        return result
    return invoke(["docker", "--host", ENDPOINT, *args], env=docker_env(), input=input,
                  timeout=timeout, check=check)


def profile_state():
    result = colima("list", "--json", timeout=30).decode()
    for line in result.splitlines():
        entry = json.loads(line)
        if entry.get("name") == PROFILE:
            return entry.get("status", "Unknown")
    return "Absent"


def guest_platform():
    guest_arch = guest("uname", "-m").decode().strip()
    mapping = {"aarch64": ("arm64", "linux/arm64"), "x86_64": ("x86_64", "linux/amd64")}
    if guest_arch not in mapping or platform.machine() != mapping[guest_arch][0]:
        raise Refused(f"Unexpected guest architecture {guest_arch} for host {platform.machine()}")
    return mapping[guest_arch][1]


def verify_image_arch(image, target_platform):
    observed = docker("image", "inspect", image, "--format", "{{.Os}}/{{.Architecture}}").stdout.decode().strip()
    if observed != target_platform:
        raise Refused(f"Reusable image architecture {observed} differs from {target_platform}")


def endpoint_info():
    no_symlinks(SOCKET)
    if not SOCKET.exists():
        raise EndpointUnavailable("Named Colima profile has no local Unix Docker socket")
    if not stat.S_ISSOCK(SOCKET.stat().st_mode):
        raise Refused("Named Colima profile has no local Unix Docker socket")
    # A Unix socket can be stale. The profile-specific path and Linux engine
    # must both pass before any Docker mutation.
    try:
        response = docker("info", "--format", "{{json .}}", timeout=30, check=False)
        if response.returncode:
            error = response.stderr.decode(errors="replace")
            if "cannot connect to the docker daemon" in error.lower() or "connection refused" in error.lower():
                raise EndpointUnavailable("Named Docker endpoint is not responding")
            raise Refused("Cannot verify named Docker endpoint: " + error.strip())
        data = json.loads(response.stdout)
    except (ValueError, KeyError) as error:
        raise Refused("Cannot verify local Docker engine") from error
    if data.get("OSType") != "linux":
        raise Refused("Named Docker endpoint is not a Linux engine")
    if not TOOLCHAIN:
        load_toolchain(make_context())
    if data.get("ServerVersion") != TOOLCHAIN["docker_engine"]:
        raise Refused("Docker engine version differs from pinned toolchain")
    name = data.get("Name", "")
    if PROFILE not in name:
        raise Refused(f"Docker engine name does not identify {PROFILE}: {name}")
    return data


def vm_capacity():
    lines = guest("df", "-Pk", "/var/lib/docker").decode().splitlines()
    try:
        free_kib = int(lines[-1].split()[3])
    except (IndexError, ValueError) as error:
        raise Refused("Cannot measure VM Docker space") from error
    if free_kib < VM_RESERVE_KIB:
        raise Refused(f"Insufficient VM Docker space: {free_kib // 1048576} GiB free")
    return free_kib * 1024


def share_probe():
    no_symlinks(RUNS)
    RUNS.mkdir(parents=True, exist_ok=True)
    probe = RUNS / ("preflight-" + uuid.uuid4().hex)
    probe.mkdir(mode=0o700)
    owned = OwnedDirectory(probe)
    try:
        verify_source(probe)
    finally:
        try:
            owned.remove()
        finally:
            owned.close()


def verify_source(source):
    import shlex
    source = no_symlinks(source)
    if not source.is_dir():
        raise Refused("Exact bind source is not a directory")
    prefix = ".vm-source-" + uuid.uuid4().hex
    host_path = source / (prefix + "-host")
    guest_path = source / (prefix + "-guest")
    try:
        host_bytes = os.urandom(32)
        host_path.write_bytes(host_bytes)
        if guest("cat", str(host_path)) != host_bytes:
            raise Refused("VM sees different bytes at the exact bind source")
        token = uuid.uuid4().hex.encode()
        command = f"printf %s {shlex.quote(token.decode())} > {shlex.quote(str(guest_path))}"
        guest("sh", "-c", command)
        if guest_path.read_bytes() != token:
            raise Refused("VM share is not writable or does not round-trip bytes")
    finally:
        host_path.unlink(missing_ok=True)
        guest_path.unlink(missing_ok=True)


def fingerprint(context=None):
    context = make_context() if context is None else context
    digest = hashlib.sha256()
    digest.update(platform.machine().encode())
    digest.update(platform.system().encode())
    digest.update(colima("version"))
    digest.update(invoke(["docker", "--version"]).stdout)
    digest.update(context)
    return digest.hexdigest()[:20]


def image_name():
    return "ha-ops-dev:" + fingerprint()


def image_present(image):
    result = docker("image", "inspect", image, check=False)
    if result.returncode and "No such image" not in result.stderr.decode(errors="replace"):
        raise Refused("Cannot inspect reusable image: " + result.stderr.decode(errors="replace"))
    return result.returncode == 0


def installed():
    if not TOOLCHAIN:
        load_toolchain(make_context())
    missing = [name for name in ("colima", "docker") if not shutil.which(name)]
    if missing:
        if not shutil.which("brew"):
            raise Refused("Homebrew is required to provision Colima and Docker CLI")
        environment = os.environ.copy()
        environment["HOMEBREW_NO_AUTO_UPDATE"] = "1"
        available = json.loads(invoke(["brew", "info", "--json=v2", *missing], env=environment).stdout)
        formulae = {item["name"]: item["versions"]["stable"] for item in available["formulae"]}
        for name in missing:
            pin = TOOLCHAIN["docker_cli" if name == "docker" else "colima"]
            if formulae.get(name) != pin:
                raise Refused(f"Homebrew {name} {formulae.get(name)} differs from pinned {pin}; no install attempted")
        # Homebrew's dependency resolver installs the Lima/QEMU/VZ support used
        # by Colima; no global Docker context or service is changed here.
        invoke(["brew", "install", *missing], env=environment, timeout=1800)
    colima_output = colima("version").decode()
    docker_output = invoke(["docker", "--version"]).stdout.decode()
    if not re.search(r"\bversion " + re.escape(TOOLCHAIN["colima"]) + r"\b", colima_output):
        raise Refused("Colima version differs from pinned toolchain")
    if not re.search(r"\bversion " + re.escape(TOOLCHAIN["docker_cli"]) + r"\b", docker_output):
        raise Refused("Docker CLI version differs from pinned toolchain")


def start_vm():
    no_symlinks(LOCAL)
    LOCAL.mkdir(parents=True, exist_ok=True)
    no_symlinks(RUNS)
    RUNS.mkdir(parents=True, exist_ok=True)
    config = LOCAL / "docker-cli"
    no_symlinks(config)
    config.mkdir(mode=0o700, exist_ok=True)
    settings = config / "config.json"
    no_symlinks(settings)
    if not settings.exists():
        settings.write_text("{}\n")
    if settings.read_text() != "{}\n":
        raise Refused("Local Docker CLI config is unexpectedly modified")
    new_profile = not (Path.home() / ".colima" / PROFILE / "colima.yaml").exists()
    capacity(LOCAL, HOST_RESERVE + SETUP_HEADROOM + ((DISK_GIB + ROOT_DISK_GIB) * GIB if new_profile else 0))
    before = active_context()
    state = profile_state()
    if state == "Broken":
        try:
            endpoint_info()
        except EndpointUnavailable:
            # A genuinely broken profile can be stopped without deleting its
            # disk, then restarted with the same profile settings.
            colima("stop", PROFILE)
        except (Refused, OSError) as error:
            raise Refused("Cannot inspect named Colima profile; recovery refused: " + str(error)) from error
    colima("start", PROFILE, "--runtime", "docker", "--cpus", str(CPU),
           "--memory", str(MEMORY_GIB), "--disk", str(DISK_GIB), "--root-disk", str(ROOT_DISK_GIB),
           "--mount", f"{LOCAL}:w", "--activate=false", timeout=1200)
    after = active_context()
    if after != before:
        raise Refused("Colima unexpectedly changed the active Docker context")


def ready(*, for_build=False):
    host_free = capacity(LOCAL, HOST_RESERVE + (SETUP_HEADROOM if for_build else RUN_HEADROOM))
    info = endpoint_info()
    share_probe()
    vm_free = vm_capacity()
    return {"host_free_bytes": host_free, "vm_free_bytes": vm_free,
            "docker_engine": info.get("ServerVersion"), "docker_name": info.get("Name")}


def make_context():
    """Build one immutable tar stream; its bytes are hashed and sent to Docker."""
    contents = {}
    for name, source in sorted(BUILD_INPUTS.items()):
        source = no_symlinks(source)
        snapshot = snapshot_input(source)
        kind, signature = snapshot["records"][()]
        if kind != "file":
            raise Refused(f"Build input is not a regular file: {name}")
        handle = _open_input(source)
        try:
            if _input_signature(os.fstat(handle)) != signature:
                raise Refused(f"Build input changed before copying: {name}")
            chunks = []
            while True:
                block = os.read(handle, 1024 * 1024)
                if not block:
                    break
                chunks.append(block)
            if _input_signature(os.fstat(handle)) != signature:
                raise Refused(f"Build input changed while copying: {name}")
        finally:
            os.close(handle)
        check = _open_input(source)
        try:
            if _input_signature(os.fstat(check)) != signature or mount_points() != snapshot["mounts"]:
                raise Refused(f"Build input changed while copying: {name}")
        finally:
            os.close(check)
        contents[name] = b"".join(chunks)
    stream = io.BytesIO()
    with tarfile.open(fileobj=stream, mode="w") as archive:
        for name, data in sorted(contents.items()):
            item = tarfile.TarInfo(name)
            item.size = len(data)
            item.mode = 0o644
            item.mtime = 0
            archive.addfile(item, io.BytesIO(data))
    return stream.getvalue()


def load_toolchain(context):
    """Use the exact verified archive bytes that will be sent to Docker."""
    try:
        with tarfile.open(fileobj=io.BytesIO(context), mode="r:") as archive:
            source = archive.extractfile("toolchain.json")
            if source is None:
                raise Refused("Build archive has no toolchain.json")
            parsed = json.load(source)
        required = ("colima", "docker_cli", "docker_engine", "guest_git", "guest_git_debian")
        if not isinstance(parsed, dict) or any(not isinstance(parsed.get(name), str) for name in required):
            raise Refused("Invalid pinned toolchain data")
    except (tarfile.TarError, KeyError, ValueError, TypeError) as error:
        raise Refused("Cannot load pinned toolchain from verified build archive") from error
    TOOLCHAIN.clear()
    TOOLCHAIN.update(parsed)


def setup(*, exact_sources=()):
    context = make_context()
    load_toolchain(context)
    new_profile = not (Path.home() / ".colima" / PROFILE / "colima.yaml").exists()
    capacity(HERE, HOST_RESERVE + SETUP_HEADROOM + ((DISK_GIB + ROOT_DISK_GIB) * GIB if new_profile else 0))
    installed()
    start_vm()
    measurements = ready(for_build=True)
    # Check the actual fixture paths while the VM is available, before an
    # image build or smoke container can mutate Docker state.
    for source in exact_sources:
        verify_source(source)
    target_platform = guest_platform()
    build_fingerprint = fingerprint(context)
    image = "ha-ops-dev:" + build_fingerprint
    candidate = None
    build_error = None
    try:
        if not image_present(image):
            candidate = "ha-ops-dev:build-" + uuid.uuid4().hex
            docker("build", "--platform", target_platform, "--tag", candidate,
                   "-", input=context, timeout=1800)
            docker("tag", candidate, image)
    except BaseException as error:
        build_error = error
    cleanup_error = None
    if candidate:
        try:
            removed = docker("image", "rm", candidate, check=False)
            if image_present(candidate):
                detail = removed.stderr.decode(errors="replace").strip() if removed.returncode else "tag remains"
                raise Refused(detail)
        except (Refused, OSError, ValueError, subprocess.SubprocessError) as error:
            cleanup_error = error
    if cleanup_error:
        detail = f"Temporary image tag cleanup failed for {candidate}: {cleanup_error}"
        if build_error:
            detail = f"Image build failed: {build_error}; {detail}"
        raise Refused(detail) from cleanup_error
    if build_error:
        raise build_error
    # No bind mount is needed for this smoke test. A failed smoke test cannot
    # falsely certify the persistent image.
    verify_image_arch(image, target_platform)
    smoke = docker("run", "--rm", "--network", "none", "--platform", target_platform, image, "sh", "-c",
                   "python3 -c 'import pytest' && git --version", timeout=120).stdout.decode()
    if "git version " + TOOLCHAIN["guest_git"] not in smoke:
        raise Refused("Guest Git version differs from pinned toolchain")
    return {"image": image, "fingerprint": build_fingerprint, "platform": target_platform, **measurements,
            "colima": colima("version").decode().strip(),
            "docker_cli": invoke(["docker", "--version"]).stdout.decode().strip(),
            "git_host": invoke(["git", "--version"]).stdout.decode().strip(),
            "python_host": platform.python_version(), "host_arch": platform.machine(),
            "vm_arch": guest("uname", "-m").decode().strip(),
            "profile": PROFILE, "socket": ENDPOINT}


def owned_container(name, run_id):
    result = docker("container", "inspect", name, timeout=10, check=False)
    if result.returncode:
        if "no such" in result.stderr.decode(errors="replace").lower():
            return None
        raise Refused("Cannot inspect owned container")
    entry = json.loads(result.stdout)[0]
    if entry["Config"]["Labels"].get("ha-ops.dev.run") != run_id:
        raise Refused("Container name collision with another owner")
    container_id = entry.get("Id")
    if not container_id:
        raise Refused("Owned container has no immutable ID")
    return container_id


def remove_owned(name, run_id):
    container_id = owned_container(name, run_id)
    if not container_id:
        return
    failures = []
    errors = (OSError, RuntimeError, subprocess.SubprocessError, ValueError)
    try:
        docker("rm", "--force", container_id, timeout=10)
    except errors as error:
        failures.append(f"removal: {error}")
    try:
        if owned_container(container_id, run_id):
            failures.append("Owned container remains after removal")
    except errors as error:
        failures.append(f"inspection: {error}")
    if failures:
        raise Refused("Owned container cleanup failed: " + ", ".join(failures))


GENERATED_INPUTS = {".git", ".local", ".codex-audit", "node_modules", "__pycache__", ".pytest_cache", ".DS_Store"}


def mount_points():
    """Read the host mount table; a nested mount is outside the checkout."""
    result = invoke(["mount"], timeout=30).stdout.decode(errors="replace")
    points = set()
    system = platform.system()
    if system not in ("Darwin", "Linux"):
        raise Refused(f"Unsupported host mount format: {system}")
    for line in result.splitlines():
        _, separator, tail = line.partition(" on ")
        if not separator or " (" not in tail:
            raise Refused("Cannot parse host mount boundaries")
        location = tail.rsplit(" (", 1)[0]
        if system == "Linux":
            # Linux adds `type FSTYPE`; Darwin reports the full path directly.
            location, delimiter, filesystem = location.rpartition(" type ")
            if not delimiter or not filesystem:
                raise Refused("Cannot parse Linux mount boundary")
        if not location.startswith("/"):
            raise Refused("Cannot parse host mount boundary path")
        points.add(Path(location.replace("\\040", " ")))
    if not points:
        raise Refused("Cannot verify host mount boundaries")
    return points


def _visible_children(handle):
    return tuple(sorted(name for name in os.listdir(handle) if name not in GENERATED_INPUTS))


def _reject_mount_crossings(source, points):
    for point in points:
        if point != ROOT and (point == ROOT or ROOT in point.parents):
            if point == source or point in source.parents or source in point.parents:
                raise Refused(f"Input crosses a mounted filesystem: {point}")


def _input_signature(entry):
    identity = (entry.st_dev, entry.st_ino, entry.st_mode)
    if stat.S_ISREG(entry.st_mode):
        return identity + (entry.st_size, entry.st_mtime_ns, entry.st_ctime_ns)
    return identity


def _open_directory_chain(path):
    """Open every absolute ancestor without following a replaceable symlink."""
    current = os.open("/", os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
    try:
        for component in Path(path).parts[1:]:
            following = os.open(component, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW,
                                dir_fd=current)
            os.close(current)
            current = following
        return current
    except BaseException:
        os.close(current)
        raise


def _open_input(source):
    current = _open_directory_chain(ROOT)
    try:
        for component in source.relative_to(ROOT).parts:
            before = os.stat(component, dir_fd=current, follow_symlinks=False)
            if stat.S_ISLNK(before.st_mode):
                raise Refused(f"Symlink in input: {source}")
            if stat.S_ISDIR(before.st_mode):
                flags = os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW
            elif stat.S_ISREG(before.st_mode):
                flags = os.O_RDONLY | os.O_NONBLOCK | os.O_NOFOLLOW
            else:
                raise Refused(f"Input is not a regular file or directory: {source}")
            following = os.open(component, flags, dir_fd=current)
            if _input_signature(os.fstat(following)) != _input_signature(before):
                os.close(following)
                raise Refused(f"Input changed while opening: {source}")
            os.close(current)
            current = following
        return current
    except BaseException:
        os.close(current)
        raise


def _open_input_child(parent, name, expected):
    kind, signature = expected
    flags = os.O_RDONLY | os.O_NOFOLLOW
    flags |= os.O_DIRECTORY if kind == "directory" else os.O_NONBLOCK
    child = os.open(name, flags, dir_fd=parent)
    if _input_signature(os.fstat(child)) != signature:
        os.close(child)
        raise Refused(f"Input changed after preflight: {name}")
    return child


def snapshot_input(source):
    """Record a safe source tree through descriptors anchored at the repo root."""
    source = no_symlinks(source)
    if source != ROOT and ROOT not in source.parents:
        raise Refused("Input must be inside this repository")
    parts = source.relative_to(ROOT).parts
    if any(part in GENERATED_INPUTS for part in parts):
        raise Refused("Generated input path is not allowed")
    mounts = mount_points()
    _reject_mount_crossings(source, mounts)
    records = {}
    children = {}
    total = 0
    root_device = ROOT.stat().st_dev

    def scan(handle, relative):
        nonlocal total
        entry = os.fstat(handle)
        if entry.st_dev != root_device:
            raise Refused(f"Input crosses a mounted filesystem: {relative}")
        if stat.S_ISREG(entry.st_mode):
            if entry.st_nlink != 1:
                raise Refused(f"Hard-linked input file is not allowed: {relative}")
            records[relative] = ("file", _input_signature(entry))
            total += entry.st_size
            return
        if not stat.S_ISDIR(entry.st_mode):
            raise Refused(f"Input is not a regular file or directory: {relative}")
        records[relative] = ("directory", _input_signature(entry))
        names = _visible_children(handle)
        children[relative] = names
        for name in names:
            before = os.stat(name, dir_fd=handle, follow_symlinks=False)
            if stat.S_ISLNK(before.st_mode):
                raise Refused(f"Symlink in input: {source / Path(*relative) / name}")
            directory = stat.S_ISDIR(before.st_mode)
            if not directory and not stat.S_ISREG(before.st_mode):
                raise Refused(f"Input is not a regular file or directory: {name}")
            child = _open_input_child(handle, name,
                                      ("directory" if directory else "file", _input_signature(before)))
            try:
                location = relative + (name,)
                scan(child, location)
            finally:
                os.close(child)
        if _visible_children(handle) != names:
            raise Refused(f"Input directory changed during preflight: {relative}")

    try:
        handle = _open_input(source)
        try:
            scan(handle, ())
        finally:
            os.close(handle)
    except OSError as error:
        raise Refused(f"Input changed or cannot be opened safely: {error}") from error
    return {"source": source, "records": records, "children": children, "total": total,
            "mounts": mounts}


def validate_input(source):
    return snapshot_input(source)["total"]


def copy_input(source, destination, *, expected=None):
    source = no_symlinks(source)
    destination = no_symlinks(destination)
    snapshot = snapshot_input(source) if expected is None else expected
    if snapshot["source"] != source:
        raise Refused("Input snapshot does not match requested source")
    if mount_points() != snapshot["mounts"]:
        raise Refused("Host mounts changed after input preflight")
    _reject_mount_crossings(source, snapshot["mounts"])
    owned = None

    def copy_entry(handle, relative, target):
        kind, signature = snapshot["records"][relative]
        entry = os.fstat(handle)
        if _input_signature(entry) != signature:
            raise Refused(f"Input changed after preflight: {relative}")
        if kind == "file":
            with target.open("xb") as output:
                while True:
                    block = os.read(handle, 1024 * 1024)
                    if not block:
                        break
                    output.write(block)
            if _input_signature(os.fstat(handle)) != signature:
                raise Refused(f"Input changed during copy: {relative}")
            target.chmod(stat.S_IMODE(entry.st_mode) & 0o777)
            return
        if _visible_children(handle) != snapshot["children"][relative]:
            raise Refused(f"Input directory changed after preflight: {relative}")
        target.mkdir(mode=0o700)
        for name in snapshot["children"][relative]:
            location = relative + (name,)
            child = _open_input_child(handle, name, snapshot["records"][location])
            try:
                copy_entry(child, location, target / name)
            finally:
                os.close(child)
        if _visible_children(handle) != snapshot["children"][relative]:
            raise Refused(f"Input directory changed during copy: {relative}")

    try:
        handle = _open_input(source)
        try:
            if _input_signature(os.fstat(handle)) != snapshot["records"][()][1]:
                raise Refused("Input root changed after preflight")
            destination.mkdir(mode=0o700)
            owned = OwnedDirectory(destination)
            if snapshot["records"][()][0] == "file":
                copy_entry(handle, (), destination / source.name)
            else:
                if _visible_children(handle) != snapshot["children"][()]:
                    raise Refused("Input root directory changed after preflight")
                for name in snapshot["children"][()]:
                    location = (name,)
                    child = _open_input_child(handle, name, snapshot["records"][location])
                    try:
                        copy_entry(child, location, destination / name)
                    finally:
                        os.close(child)
                if _visible_children(handle) != snapshot["children"][()]:
                    raise Refused("Input root directory changed during copy")
        finally:
            os.close(handle)
    except BaseException as error:
        if owned is not None:
            try:
                owned.remove()
            finally:
                owned.close()
        if isinstance(error, OSError):
            raise Refused(f"Input changed or cannot be copied safely: {error}") from error
        raise
    try:
        if mount_points() != snapshot["mounts"]:
            owned.remove()
            raise Refused("Host mounts changed during input copy")
    finally:
        owned.close()


def protected_command(command):
    """Normalize only documented argv forms; shell/Python programs are opt-outs."""
    command = list(command)
    prefix = []
    if command and Path(command[0]).name == "env":
        prefix.append(command.pop(0))
        while command and re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*=.*", command[0], re.DOTALL):
            prefix.append(command.pop(0))
        if command and command[0].startswith("-"):
            raise Refused("Protected env form accepts NAME=VALUE assignments only")
    if not command:
        raise Refused("Missing command")
    executable = Path(command[0]).name
    offset = 3 if re.fullmatch(r"python(?:3(?:\.[0-9]+)?)?", executable) and command[1:3] == ["-m", "pytest"] else 1 if executable in {"pytest", "pytest-3"} else None
    if offset is not None:
        return prefix + ["python3", "dev/test_runner.py", "--artifacts", "/workspace/output/test-diagnostics", "--", *command[offset:]]
    if executable.startswith("python") and len(command) > 1 and command[1] in {"dev/test_runner.py", "/workspace/input/dev/test_runner.py"}:
        # The writable bind is mandatory even for an already canonical invocation.
        if "--artifacts" in command or any(value.startswith("--artifacts=") for value in command):
            raise Refused("Container canonical runner owns --artifacts")
        return prefix + command[:2] + ["--artifacts", "/workspace/output/test-diagnostics", *command[2:]]
    return prefix + command


def persist_inner(output, evidence):
    source = output / "test-diagnostics"
    if not source.exists():
        return
    no_symlinks(source)
    children = list(source.iterdir())
    if len(children) > 16:
        raise Refused("Too many nested diagnostic runs")
    target = evidence.path / "inner"
    target.mkdir(mode=0o700, exist_ok=True)
    for run in children:
        no_symlinks(run)
        if not re.fullmatch(r"run-[0-9a-f]{32}", run.name) or not run.is_dir():
            raise Refused("Unexpected inner diagnostic entry")
        destination = target / run.name
        destination.mkdir(mode=0o700, exist_ok=True)
        for name in ("manifest.json", "stdout.log", "stderr.log", "stdout.tail.log", "stderr.tail.log"):
            path = no_symlinks(run / name)
            if not path.is_file() or path.stat().st_size > guard.CAP + 65536:
                raise Refused("Invalid or oversize inner diagnostic file")
            with guard.private_file(destination / name, "wb") as handle:
                handle.write(path.read_bytes())


def persist_machines(output, evidence, profile, containers):
    """Retain bounded per-attempt machine records before owned output removal."""
    rows = []
    for attempt, container in enumerate(containers):
        name = 'test-plan-' + profile + '-' + str(attempt) + '.json'
        path = no_symlinks(output / name)
        if not path.is_file() or path.stat().st_size > 64 * 1024 * 1024:
            raise Refused('Missing/oversize execution machine evidence: ' + name)
        fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
        with os.fdopen(fd, 'rb') as source:
            if not stat.S_ISREG(os.fstat(source.fileno()).st_mode):
                raise Refused('Execution machine is not regular')
            raw = source.read(64 * 1024 * 1024 + 1)
            if len(raw) > 64 * 1024 * 1024:
                raise Refused('Oversize execution machine evidence')
        with guard.private_file(evidence.path / name, 'wb') as handle:
            handle.write(raw)
        rows.append({'profile': profile, 'attempt': attempt, 'container': container['id'], 'file': name})
    evidence.data['machine_records'] = rows


def container_wait(container_id, run_id, evidence):
    """Retain bounded logs/state even when wait fails, before exact removal."""
    first, waited, code = None, None, None
    errors = []
    try:
        waited = docker("wait", container_id, timeout=1800, check=False)
        if getattr(waited, "watchdog_reason", None) == "timeout":
            raise subprocess.TimeoutExpired("owned Docker wait", 1800, output=waited.stdout, stderr=waited.stderr)
        if (getattr(waited, "watchdog_reason", "completed") != "completed" or
                getattr(waited, "supervisor_exit_code", waited.returncode) or waited.returncode):
            raise Refused("Docker wait client exit " + str(waited.returncode))
        code = int(waited.stdout.strip())
    except BaseException as error:
        first = error
    finally:
        try:
            logs = docker("logs", container_id, timeout=10, check=False)
            log_reason = getattr(logs, "watchdog_reason", "completed")
            log_code = getattr(logs, "supervisor_exit_code", logs.returncode)
            evidence.data.setdefault("log_captures", []).append({"raw_returncode": logs.returncode,
                "supervisor_exit_code": log_code, "watchdog_reason": log_reason,
                "evidence_path": getattr(logs, "evidence_path", None)})
            if logs.returncode or log_code or log_reason != "completed":
                errors.append("log capture incomplete: reason=" + str(log_reason) + "; supervisor=" + str(log_code) + "; raw=" + str(logs.returncode))
            evidence.feed("stdout", logs.stdout, final=True)
            evidence.feed("stderr", logs.stderr, final=True)
        except BaseException as error:
            errors.append("log capture: " + type(error).__name__)
        try:
            inspected = json.loads(docker("container", "inspect", container_id, timeout=10).stdout)[0]
            if inspected.get("Id") != container_id or inspected.get("Config", {}).get("Labels", {}).get("ha-ops.dev.run") != run_id:
                raise Refused("Container evidence identity changed")
            state = inspected.get("State", {})
            evidence.data.setdefault("containers", []).append({"id": container_id,
                "docker_wait_returncode": waited.returncode if waited is not None else None,
                "watchdog_reason": getattr(waited, "watchdog_reason", None),
                "supervisor_exit_code": getattr(waited, "supervisor_exit_code", None),
                "wait_evidence_path": getattr(waited, "evidence_path", None),
                "wait_exit_code": code, "state": {key: state[key] for key in ("ExitCode", "OOMKilled", "Status") if key in state},
                "wait_failure": type(first).__name__ if first else None})
        except BaseException as error:
            errors.append("state capture: " + type(error).__name__)
        evidence.data.setdefault("capture_errors", []).extend(errors)
    if first is not None:
        raise first
    if errors:
        raise Refused("Container evidence capture incomplete: " + ", ".join(errors))
    return code


def generic_run(input_path, command, recreate=False, *, receipt_profile=None):
    if not command:
        raise Refused("A command after -- is required")
    command = protected_command(command)
    input_source = ROOT / input_path
    input_snapshot = snapshot_input(input_source)
    capacity(HERE, HOST_RESERVE + SETUP_HEADROOM + RUN_HEADROOM + input_snapshot["total"])
    no_symlinks(RUNS)
    RUNS.mkdir(parents=True, exist_ok=True)
    run_id = uuid.uuid4().hex
    run_dir = RUNS / run_id
    run_dir.mkdir(mode=0o700)
    owned = OwnedDirectory(run_dir)
    evidence = guard.Evidence(DIAGNOSTICS, {"kind": "container", "run_id": run_id})
    name = "ha-ops-dev-" + run_id
    created_id, create_attempted, first, code, failures = None, False, None, None, []
    source, output = run_dir / "input", run_dir / "output"
    try:
        copy_input(input_source, source, expected=input_snapshot)
        output.mkdir(mode=0o700)
        if receipt_profile is None:
            setup_data = setup(exact_sources=(source, output))
        else:
            # Receipt execution never installs, starts a VM, builds or pulls.
            endpoint_info()
            vm_capacity()
            for bind in (source, output):
                verify_source(bind)
            image = receipt_profile['image']
            observed = json.loads(docker('image', 'inspect', image).stdout)[0]
            if observed['Id'] != image or observed['Os'] + '/' + observed['Architecture'] != receipt_profile['platform']:
                raise Refused('Qualified cached image identity differs')
            setup_data = {'image': image, 'platform': receipt_profile['platform']}
        for attempt in range(2 if recreate else 1):
            args = ["create", "--name", name, "--label", f"ha-ops.dev.run={run_id}",
                    "--network", "none", "--read-only", "--tmpfs", "/tmp:exec",
                    *(["--pull", "never"] if receipt_profile is not None else []),
                    "--mount", f"type=bind,source={source},target=/workspace/input,readonly",
                    "--mount", f"type=bind,source={output},target=/workspace/output",
                    "--workdir", "/workspace/input", "--platform", setup_data["platform"],
                    setup_data["image"], *command]
            create_attempted = True
            created_id = docker(*args).stdout.decode().strip()
            inspected = json.loads(docker("container", "inspect", created_id).stdout)[0]
            if inspected.get("Id") != created_id or inspected["Config"]["Labels"].get("ha-ops.dev.run") != run_id:
                raise Refused("Created container identity or owner changed")
            mounts = {row["Destination"]: row for row in inspected["Mounts"]}
            expected = {"/workspace/input": (source, False), "/workspace/output": (output, True)}
            if set(mounts) != set(expected) or any(
                mounts[key]["Type"] != "bind" or mounts[key]["Source"] != str(path) or mounts[key]["RW"] != writable
                for key, (path, writable) in expected.items()
            ):
                raise Refused("Container mount inspection failed")
            if inspected["HostConfig"]["NetworkMode"] != "none":
                raise Refused("Container network isolation failed")
            if receipt_profile is not None:
                security = {'image': inspected.get('Image'),
                            'readonly': inspected['HostConfig'].get('ReadonlyRootfs'),
                            'network': inspected['HostConfig'].get('NetworkMode'),
                            'tmpfs': inspected['HostConfig'].get('Tmpfs'),
                            'privileged': inspected['HostConfig'].get('Privileged'),
                            'devices': inspected['HostConfig'].get('Devices'),
                            'mounts': [{'destination': k, 'rw': mounts[k]['RW']} for k in sorted(mounts)],
                            'command': command}
                if (security['image'] != receipt_profile['image'] or security['readonly'] is not True or
                        security['network'] != 'none' or security['tmpfs'] != {'/tmp': 'exec'} or
                        security['privileged'] is not False or security['devices'] not in (None, [])):
                    raise Refused('Qualified container security profile differs')
                evidence.data['receipt_profile'] = security
            docker("start", created_id)
            code = container_wait(created_id, run_id, evidence)
            if code:
                break
            if recreate and attempt == 0:
                remove_owned(created_id, run_id)
                created_id, create_attempted = None, False
    except BaseException as error:
        first = error
    finally:
        try:
            if create_attempted:
                remove_owned(created_id or name, run_id)
        except BaseException as error:
            failures.append("container cleanup: " + type(error).__name__ + ": " + guard.redact(str(error))[:1024])
        try:
            if output.exists():
                persist_inner(output, evidence)
                if receipt_profile is not None:
                    machine = no_symlinks(output / 'test-plan.json')
                    if not machine.is_file() or machine.stat().st_size > 64 * 1024 * 1024:
                        raise Refused('Missing/oversize qualified machine evidence')
                    with guard.private_file(evidence.path / 'test-plan.json', 'wb') as handle:
                        handle.write(machine.read_bytes())
        except BaseException as error:
            failures.append("inner evidence: " + type(error).__name__)
        if not failures:
            try:
                owned.remove()
            except BaseException as error:
                failures.append("fixture cleanup: " + type(error).__name__)
        try:
            owned.close()
        except BaseException as error:
            failures.append("fixture descriptor: " + type(error).__name__)
        try:
            evidence.finish(status="passed" if first is None and not failures and code == 0 else "failed",
                            command_exit_code=code, failure=type(first).__name__ if first else None,
                            primary_error=guard.redact(str(first))[:1024] if first else None,
                            cleanup_errors=failures)
        except BaseException as error:
            failures.append("evidence finalization: " + type(error).__name__)
            guard.notice("Container evidence finalization failed; primary=" + (type(first).__name__ if first else str(code)))
    if first is not None:
        raise first
    if failures:
        raise Refused("Container run incomplete: " + ", ".join(failures))
    return (code, evidence.path) if receipt_profile is not None else code




















def cleanup_run(run_id, fixture, owned=None):
    failures = []
    names = ("ha-ops-dev-" + run_id,)
    for name in names:
        try:
            remove_owned(name, run_id)
        except (Refused, OSError, ValueError, subprocess.SubprocessError) as error:
            failures.append(f"{name}: {error}")
    if failures:
        raise Refused("Exact run cleanup failed: " + "; ".join(failures))
    if owned is not None:
        owned.remove(missing_ok=True)
    elif fixture.exists() or fixture.is_symlink():
        no_symlinks(fixture)
        acquired = OwnedDirectory(fixture)
        try:
            acquired.remove()
        finally:
            acquired.close()




def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("setup")
    commands.add_parser("status")
    commands.add_parser("stop")
    run = commands.add_parser("run")
    run.add_argument("--input", required=True, type=Path)
    run.add_argument("--recreate", action="store_true")
    run.add_argument("program", nargs=argparse.REMAINDER)
    clean = commands.add_parser("cleanup")
    clean.add_argument("--run", required=True)
    args = parser.parse_args()
    try:
        if args.command == "setup":
            print(json.dumps(setup(), indent=2, sort_keys=True))
        elif args.command == "run":
            program = args.program[1:] if args.program[:1] == ["--"] else args.program
            return generic_run(args.input, program, recreate=args.recreate)
        elif args.command == "status":
            if not shutil.which("colima"):
                print(json.dumps({"profile": PROFILE, "status": "absent"}))
            else:
                state = profile_state()
                if state == "Broken":
                    # Restricted process inspection can misreport a live VM.
                    try:
                        info = endpoint_info()
                    except (Refused, OSError) as error:
                        message = str(error).lower()
                        if "permission denied" in message or "operation not permitted" in message:
                            print(json.dumps({"profile": PROFILE, "status": "unverified",
                                              "reason": "Local process or socket access denied"}, indent=2))
                            return 0
                        print(json.dumps({"profile": PROFILE, "status": "broken"}, indent=2))
                        return 0
                elif state != "Running":
                    print(json.dumps({"profile": PROFILE, "status": state.lower()}, indent=2))
                    return 0
                else:
                    info = endpoint_info()
                print(json.dumps({"profile": PROFILE, "status": "running", "image": image_name(),
                                  "host_free_bytes": shutil.disk_usage(HERE).free,
                                  "vm_free_bytes": vm_capacity(),
                                  "docker_engine": info.get("ServerVersion"),
                                  "docker_name": info.get("Name")}, indent=2))
        elif args.command == "stop":
            colima("stop", PROFILE)
        else:
            if not re.fullmatch(r"[0-9a-f]{32}", args.run):
                raise Refused("Cleanup requires an exact 32-character run ID")
            endpoint_info()
            cleanup_run(args.run, RUNS / args.run)
    except (RuntimeError, OSError, ValueError, subprocess.TimeoutExpired, KeyboardInterrupt) as error:
        guard.notice(f"Local runner refused: {error}")
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
