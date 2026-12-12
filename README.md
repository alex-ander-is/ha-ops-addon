# ha-ops-addon

Home Assistant App repository for HA Ops.

## Install in Home Assistant

1. Open Home Assistant.
2. Go to `Settings` -> `Apps` -> `Install app` (`App store`).
3. Open the three-dot menu in the top right and choose `Repositories`.
4. Paste this URL:

```text
https://github.com/alex-ander-is/ha-ops-addon
```

5. Click `Add`, close the dialog, and wait until `HA Ops` appears in the store.
6. Open `HA Ops`, click `Install`, then open the `Configuration` tab.
7. Set your Git repository settings, especially `repo_url`, `repo_branch`, and `git_ssh_key` if the repository is private.
8. Click `Save`, then `Start`.

`ha-ops` is an ingress UI for managing a Git-backed Home Assistant configuration:

- Preview live Home Assistant config before saving it to Git
- Save selected Home Assistant preview changes to the configured Git branch
- Preview Git changes through service branch merges before applying them to Home Assistant
- Select exactly which preview files Save or Apply should process
- Apply Git config as an overlay, with deletions only when explicitly selected from a preview
- Discover installed Apps and let the user choose which App configs are managed
- Require fresh system backups and create full Home Assistant backups when needed
- Create pruned local release snapshots
- Roll back from saved local releases

See [`ha-ops/README.md`](./ha-ops/README.md) for setup and behavior.

## Releasing HA Ops

Classify the change before preparing a release: `major` for an incompatible
change (the first digit increases), `minor` for new or changed compatible
functionality, or `patch` for a compatible fix or maintenance. This rule also
applies while the App is below `1.0`: an incompatible `0.Y.Z` release becomes
`1.0.0`. The history of `0.10.x` patch tags is not a version-selection rule.

1. Commit the implementation and run `./publish-release branch` from main.
   Wait for both required test jobs in the primary GitHub Actions workflow on that commit to pass.
2. Run `./release --kind minor` (or the appropriate kind). Enter the impact
   reason and changelog. Confirm to commit just the version and changelog with
   the `Release-Type` and `Release-Impact` trailers.
3. Run `./publish-release branch` again and wait for both required jobs on the
   metadata commit to pass.
4. Run `./publish-release tag` to publish the annotated tag on that exact
   commit. Verify the tag and wait for the complete tag workflow and publisher.

See [release publication gates](./TESTING.md#release-publication-gates) for
hook setup and verification.

## Presentation Assets

- `ha-ops/icon.png` is the Home Assistant Apps list icon.
- `ha-ops/logo.png` is the App presentation logo.
- Home Assistant update indicators come from Supervisor version state, not from these image files.

For local HAOS development, clone this repository into:

```text
/addons/ha-ops-addon
```

Preview Git to HA checks backup freshness before building the diff. A missing or stale
backup shows an immediate warning. Retry Preview checks again; Continue Preview Without
a Fresh Backup permits one diff review only. Apply checks independently, including a
read-only recheck for Acknowledge & Proceed. Unknown backup status cannot be bypassed.

## GitHub Release completion

A release request includes the GitHub Release record, not only the Git tag.
After both exact-tag test jobs pass, the primary workflow publisher creates the
matching section from `ha-ops/CHANGELOG.md` at that tag. It verifies the remote
annotated tag, commit and App version before writing and never creates or moves
a tag. Existing published notes are checked, not silently overwritten.

`./publish-release tag` and `resume` wait for that published record before
reporting success. On failure, inspect the workflow and the exact Release before
retrying; never blindly repeat a publication with an unknown outcome. Verify the
Release URL, body, non-draft status and Latest designation at delivery. Tooling-only
changes require no new App version. Historical backfill uses existing remote
tags only, oldest first; publication dates cannot be backdated. Preserve the
original tag/commit dates explicitly and keep existing history intact.
