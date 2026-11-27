# Upgrade HA Ops from 2.6.4 to 3.0.0

Before upgrading, finish any pending Apply or recovery in 2.6.4 and keep a
backup of the App data. Export any unpublished Git work or local Release
Snapshots you still need. The first 3.0 start clears legacy local Git state,
previews, snapshots, and recovery records from the App's private storage.
It keeps Git connection settings and leaves live Home Assistant files intact.

## Preserve SSH host trust before updating

In 2.6.4, the trusted Git host key can exist only in the old container's
`/root/.ssh/known_hosts`. Transfer it before stopping or replacing that
container. The update cannot recover trust stored only in a removed container.
If you use HTTPS, skip the SSH handoff.

1. Keep the 2.6.4 container available and let all App operations that write to
   its private storage finish. Keep those operations idle during the handoff.
2. Using an already authorized container execution method, stream the reviewed
   [SSH handoff helper](../dev/virtualization/preserve_legacy_ssh.py) to
   `python3 -` **inside the 2.6.4 container**, as the App's owner. The helper
   copies supported SSH files, including `known_hosts` and any generated
   deploy-key pair from `/data/work`, into persistent `/data/auth/ssh`. It
   verifies the copies with directory mode `0700` and file mode `0600`, and
   leaves the originals in place. A manually configured key remains in the
   protected `git_ssh_key` App option.
3. For an existing trusted SSH connection, require both `"ok": true` and
   `"trust_present": true` in the helper's result before updating. If the
   helper refuses or trust is missing, pause the upgrade and resolve it while
   the old container is available. If that container is gone, verify the Git
   server's host key fingerprint through a trusted source before establishing
   trust again.
4. Update through Supervisor and start 3.0. Confirm HA Ops can fetch the
   configured remote branch, then select the folders and Apps you want to manage.

See the [supported handoff inputs and preconditions](native-mvp-lab-qualification.md#handoff-supported-procedure)
for details. Keep key material and App data backups out of Git.
