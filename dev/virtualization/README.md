# Local HA Ops development environments

Reuse the existing VMs. Their disks and identities live outside this Git repository.
The runner here carries only the generic container execution path from the archived
6.x tooling. The old native-topology and ext4 proof commands are intentionally absent.
None of these tools is included in the HA Ops App image.

## Colima Linux runner

The existing Colima profile is `ha-ops-dev` (8 CPUs, 8 GiB RAM, 12 GiB Docker disk).
Its `colima.yaml` names the private writable host share. The runner reads that
location so this development worktree can use the same profile without changing
the VM mount or copying its cached data. Private reports and fixture files stay
under the share's `.local` directory and must never be committed.

From this repository root, inspect the profile before a development test run:

```sh
python3 dev/virtualization/ha_ops_dev.py status
```

`colima list` may falsely report `Broken` inside a restricted sandbox. Verify
through the approved host path before diagnosing or repairing the profile.
The `status` command is read-only. `setup` and `run` may start the named VM,
install missing pinned host tools, or build a new cached test image; obtain the
appropriate authorization before those effects. `run` copies the chosen
repository input into an owned disposable directory, mounts that copy read-only,
disables container networking, and provides a separate writable output mount:

```sh
python3 dev/virtualization/ha_ops_dev.py run --input . -- python3 -m pytest -q ha-ops/tests/EXAMPLE.py
```

The command above is an example for later implementation work. For a review
restricted to static analysis, do not run it. `cleanup --run RUN_ID` affects
only that runner's identified fixture; `stop` stops the named Colima profile.
Do not provision a replacement profile, prune shared images, or use live HA as
a substitute when the local environment is unavailable.

The archive branch `codex/archive-main-before-6x` retains the original runner
and detailed environment evidence. Only its generic VM and fixture mechanisms
were carried forward here; archived 6.x feature tests are not MVP requirements.

## UTM laboratories

`HA Ops Lab` and `HAUI Lab` are separate UTM VMs with their own disks. Use the
official UTM CLI for read-only identification before any VM operation. The HA
Ops lab is a disposable HAOS/Supervisor environment, never the live home HA.
Its Core endpoint is `http://127.0.0.1:18123`; the reserved App direct port is
`http://127.0.0.1:18100` and requires an installed running App. Private lab
credentials remain in the ignored Colima share at
`haops-lab-credentials.json` (mode `0600`); never print, copy into a fixture,
or commit that file. Rebuild the guest App deliberately after changing its
source, and shut down the guest cleanly before changing its VM configuration.

## Available-old-container SSH handoff

`preserve_legacy_ssh.py` is a standalone stdlib helper, deliberately outside
`ha-ops/` and its installed image. It can be streamed to Python in an available
old container that lacks the new startup importer. It copies bounded supported
SSH files to persistent `/data/auth/ssh`, reads them back and preserves originals.
It does not add a console or deployment transport. Read the exact
[supported shape, execution preconditions and qualification limits](../../docs/native-mvp-lab-qualification.md#handoff-supported-procedure)
before use. Never run its production defaults on a developer host as a test.
The isolated2.6.4 source fixture was reconstructed on a recorded current base;
it is not evidence of a production handoff or historical binary qualification.
