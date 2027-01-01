import i18n
import os
import socket
from native_paths import directory_at


def generated_deploy_key_exists(key_path, pub_path):
    return key_path.exists() and pub_path.exists()


def load_generated_public_key(pub_path):
    if not pub_path.exists():
        return ""
    return pub_path.read_text().strip()


def git_auth_mode(options, key_path, pub_path):
    if options.get("git_ssh_key", "").strip():
        return "manual"
    if generated_deploy_key_exists(key_path, pub_path):
        return "generated"
    return "none"


def generate_deploy_key(work_dir, key_path, pub_path, run_command, log):
    work_dir.mkdir(mode=0o700, parents=True, exist_ok=True)
    with directory_at(work_dir) as directory:os.fchmod(directory,0o700)
    comment = f"ha-ops@{socket.gethostname()}"
    temp_key_path = work_dir / "generated_deploy_key.new"
    temp_pub_path = work_dir / "generated_deploy_key.new.pub"
    for path in [temp_key_path, temp_pub_path]:
        if path.exists():
            path.unlink()

    try:
        result = run_command(
            [
                "ssh-keygen",
                "-t",
                "ed25519",
                "-N",
                "",
                "-C",
                comment,
                "-f",
                str(temp_key_path),
            ]
        )
    except FileNotFoundError as exc:
        raise i18n.error('error.guard_git_auth_ssh_keygen_is_not_available_inside_the_app_image') from exc
    if result.returncode != 0:
        raise RuntimeError(f"ssh-keygen failed:\n{result.stderr.strip() or result.stdout.strip()}")

    temp_key_path.replace(key_path)
    temp_pub_path.replace(pub_path)
    os.chmod(key_path, 0o600)
    public_key = load_generated_public_key(pub_path)
    log(f"Generated deploy key with comment {comment}")
    return public_key
