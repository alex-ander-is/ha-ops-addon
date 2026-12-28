# age 1.4.0 qualification

Checked **2026-12-28**. This records the completed dependency decision and
bounded executed evidence for [the implementation assignment](planned-next-encrypted-files.md).
No App implementation, host/App installation, live change or release is claimed.

## Decision and sources

Select FiloSottile age 1.4.0 CLI plus age-keygen under BSD-3-Clause. The stable
release was published 2026-12-01; native hybrid key generation is the 1.4 default.
Pin explicit `-pq=true`; use classic native imports only for historical decryption.
The CLI fits existing Python subprocess boundaries without another compiled App
service, wrapper library/provider or crypto implementation. This is native-format
and software-integration qualification; no mathematical security/hardness analysis
was performed or is required by this assignment.

- [Official1.4.0 release](https://github.com/FiloSottile/age/releases/tag/v1.4.0).
- [Pinned keygen manual](https://raw.githubusercontent.com/FiloSottile/age/v1.4.0/doc/age-keygen.1.ronn), [age manual](https://raw.githubusercontent.com/FiloSottile/age/v1.4.0/doc/age.1.ronn), [license](https://raw.githubusercontent.com/FiloSottile/age/v1.4.0/LICENSE) and [Sigsum instructions](https://raw.githubusercontent.com/FiloSottile/age/v1.4.0/SIGSUM.md).
- [Released Supervisor 2026.12.0 ingress source](https://raw.githubusercontent.com/home-assistant/supervisor/2026.12.0/supervisor/api/ingress.py), [header/group constants](https://raw.githubusercontent.com/home-assistant/supervisor/2026.12.0/supervisor/const.py) and [ingress guide](https://contributors.home-assistant.io/apps/guides/ingress/).
- [HA recovery-kit UX](https://www.home-assistant.io/more-info/backup-emergency-kit) informs explicit external recovery export; HA Ops retains its own native age key/format.

## Software maintenance and advisory scope

The release, [current issue index](https://github.com/FiloSottile/age/issues) and
software advisories were inspected on the check date.
[GHSA-32gq-x56h-299c](https://github.com/FiloSottile/age/security/advisories/GHSA-32gq-x56h-299c)
affects plugin handling before 1.2.1; selected 1.4.0 is after that fix and this MVP
refuses plugins. [Issue 768](https://github.com/FiloSottile/age/issues/768) concerns
plugin stdout bounds and is outside this plugin-free route;
[issue 786](https://github.com/FiloSottile/age/issues/786) concerns Windows
permissions rather than the Linux App. These are relevant-scenario observations,
not a claim that the project has no other defects. Stable-format backward
readability is documented upstream. This review does not investigate attacks on
cryptographic foundations or assess their hardness.

## Exact official archives and provenance

All three archives were downloaded for isolated qualification and their SHA256
matched the GitHub release API published digests over HTTPS. Binary hashes and
sizes below were measured after that check. No local machine paths or private
keys are needed to reproduce these results.

| Target | Official archive | Bytes | Pinned archive SHA256 |
| --- | --- | ---: | --- |
| HA BUILD_ARCH aarch64 | [age-v1.4.0-linux-arm64.tar.gz](https://github.com/FiloSottile/age/releases/download/v1.4.0/age-v1.4.0-linux-arm64.tar.gz) | 17791351 | `2d6f8a8c3eb30f365103993601a71fce71e57eeccf6a4c43c42192f899eab436` |
| HA BUILD_ARCH amd64 | [age-v1.4.0-linux-amd64.tar.gz](https://github.com/FiloSottile/age/releases/download/v1.4.0/age-v1.4.0-linux-amd64.tar.gz) | 19429511 | `63d2f666efd5456eff86c956449ecb322f2b6eb6c5a5af4714ebb318650867cd` |
| Qualification host Darwin arm64 | [age-v1.4.0-darwin-arm64.tar.gz](https://github.com/FiloSottile/age/releases/download/v1.4.0/age-v1.4.0-darwin-arm64.tar.gz) | 18128277 | `4df1e454ac5385da12332df159e74c1c834cd59aac80dc084d0dcac3a9ce4876` |

| Target | Executable | Bytes | Measured SHA256 |
| --- | --- | ---: | --- |
| age-v1.4.0-darwin-arm64.tar.gz | age | 6521202 | `07af3c9eb6db71ff3a59ab89a08fa7af08bd80bbf4d8295b1c5fe0a61de2dc81` |
| age-v1.4.0-darwin-arm64.tar.gz | age-keygen | 3806626 | `950cb06b5860ead929d6723d71e9aa126ff6a70f49ed3c7084a1e416dd78f152` |
| age-v1.4.0-linux-amd64.tar.gz | age | 7020545 | `6626cb0c408c915ed7a0142e07a372407b7026acc851ae9850bdfed17f5707af` |
| age-v1.4.0-linux-amd64.tar.gz | age-keygen | 4051324 | `bcc001aa922dd062ebc8a83385abac101737e3cab7e7efc316097c374fabb7e3` |
| age-v1.4.0-linux-arm64.tar.gz | age | 6550664 | `e4421cf4609c8a83ed592883e4db33e52749652dd112278acadd86af89cbebec` |
| age-v1.4.0-linux-arm64.tar.gz | age-keygen | 3853943 | `d39bd4691bbde42d45650bde691c672ee01fae0462fe719a6ed223441622a523` |

Matching upstream Sigsum proof files were obtained, but **Sigsum verification was
not performed** because a verifier was unavailable. A downloaded proof is not a
verified proof. Mandatory build authentication remains the exact pinned archive
SHA256 checked **before any archive listing/extraction**; retain accurate Sigsum
verification status in provenance and never label it verified without execution.
This status does not reopen the selected dependency/provider decision.

| Proof asset | Bytes | Published SHA256 |
| --- | ---: | --- |
| [age-v1.4.0-darwin-arm64.tar.gz.proof](https://github.com/FiloSottile/age/releases/download/v1.4.0/age-v1.4.0-darwin-arm64.tar.gz.proof) | 1996 | `c77a6a002b19c3858e1cd92358583823435c6992e2b9c6fe4179ab1edf51e917` |
| [age-v1.4.0-linux-amd64.tar.gz.proof](https://github.com/FiloSottile/age/releases/download/v1.4.0/age-v1.4.0-linux-amd64.tar.gz.proof) | 1996 | `ceca6514c1e74e3e17de97e17736b0b1cfc59deab9a11bb9ac12ef4b2477f865` |
| [age-v1.4.0-linux-arm64.tar.gz.proof](https://github.com/FiloSottile/age/releases/download/v1.4.0/age-v1.4.0-linux-arm64.tar.gz.proof) | 1921 | `a44288eeefa0fa2a03dcd2bab72ad44224964c9511aabbe02c56f64fce43df2e` |

## Exact archive-member allowlist

All three measured archives contain exactly these nine entries. Authenticate the
whole archive before listing/validating them. Require one directory `age` and
these eight regular files, with no duplicates, links, devices or extra members:

```text
age/age-plugin-tag
age/age-inspect
age/age
age/age-plugin-pq
age/age-plugin-batchpass
age/LICENSE
age/age-plugin-tagpq
age/age-keygen
```

Install only `age/age`, `age/age-keygen` and `age/LICENSE`. The four known plugin
executables and age-inspect are archive content only: do not install or invoke
them. Install the two selected binaries at 0755 under `/usr/local/bin` and the
license at 0644 in `/usr/share/licenses/age/LICENSE`; remove owned archive/scratch.

## Executed functional and static checks

The isolated functional run used official **Darwin arm64** binaries, not a Linux
image. Thirteen recorded outcomes were checked; negative outcomes below are
intentional safety observations. Disposable generated keys/synthetic bytes only.

| Check | Executed result |
| --- | --- |
| Exact1.4.0 binary version | Observed/passed |
| Explicit native keygen -pq=true | Observed/passed |
| Native -y public recipient derivation | Observed/passed |
| New identity file mode 0600 | Observed/passed |
| Empty bytes exact round trip | Observed/passed |
| UTF-8/CRLF JSON exact round trip | Observed/passed |
| Large synthetic file exact round trip | Observed/passed |
| Repeated same plaintext gives different ciphertext | Observed/passed |
| Wrong identity refuses | Observed/passed |
| Truncated input refuses | Observed/passed |
| Partial stdout observed before failed truncated stream | Observed/passed |
| Invalid final payload refuses | Observed/passed |
| Private keys/plaintext logged | Not logged (required) |

The partial-stdout observation makes complete quarantine mandatory: a valid-looking
prefix, successful parse of a prefix or early bytes cannot authorize a Result,
object or write before EOF+exit0 and all final checks.

| Linux binary | ELF inspection | Interpreter |
| --- | --- | --- |
| age-v1.4.0-linux-amd64.tar.gz / age | ELF64 little-endian, machine 62 (x86-64) | No PT_INTERP |
| age-v1.4.0-linux-amd64.tar.gz / age-keygen | ELF64 little-endian, machine 62 (x86-64) | No PT_INTERP |
| age-v1.4.0-linux-arm64.tar.gz / age | ELF64 little-endian, machine 183 (AArch64) | No PT_INTERP |
| age-v1.4.0-linux-arm64.tar.gz / age-keygen | ELF64 little-endian, machine 183 (AArch64) | No PT_INTERP |

**Linux execution was not performed.** The prepared Colima profile was stopped;
no VM/container start, build or App/host installation was performed for this
qualification. ELF inspection and Darwin behavior do not prove Alpine/musl
execution. Existing runtime-profile status for the old APK closure does not
qualify newly added age. No installed image size, peak RSS or target-runtime
timing is invented from the archive measurements.

## Packaging and platform acceptance

Implement this fixed packaging route; it is an acceptance gate, not a new
dependency-selection exercise:

1. Keep `ghcr.io/home-assistant/base:3.24-2026.08.0@sha256:93ef607824e3f27e868f11b10938283a98bf880ed57bcf8eaa81c6c2d521f6f5` and the existing retained signed APK closure/runtime-pip.lock byte-identical. Do not use apk age, edge/community substitution, latest URLs or an unretained package.
2. Add `ha-ops/runtime-age.lock` containing exact BUILD_ARCH→archive URL/SHA256, measured binary digests above and target format. `runtime-install.sh` authenticates the complete archive BEFORE listing/extraction, permits only expected regular members under age/, installs only age and age-keygen at `/usr/local/bin`0755 and upstream license, then removes archive/scratch. After authentication, require exactly the measured member/type allowlist below; refuse duplicates, traversal, links/devices, unknown members or a bad digest. Extract/install ONLY the three required files; known plugin/inspect members are not installed or invoked. Do not retain a Go compiler. Dockerfile COPY paths are relative to ha-ops/. No runtime download/update/network or fallback.
3. Execute both aarch64 and amd64 binaries in the EXACT pinned Alpine image. Prove correct ELF/static/no-interpreter behavior, exact version/keygen and all 13 functional outcomes, especially partial-output rejection. Measure installed binary/image cost, elapsed time and peak RSS under current native file/aggregate budgets. Retain normal build/provenance logs with no keys/plaintext. If this exact asset fails, return the concrete defect to architecture rather than silently changing tool/version/provider.
4. Extend runtime-profile.json with actual version/hash/architecture/platform results and honest archive/Sigsum status. Complete the synthetic encrypted native end-to-end/containment, App visual and Lab gates in the implementation assignment before feature acceptance. The platform and integration work is not authorized by this documentation delivery.

Reproducible archive admission order (public asset/digest only):

```sh
curl --fail --location --output "$archive" "$pinned_official_url"
printf '%s  %s\n' "$pinned_sha256" "$archive" | sha256sum --check -
# Only after successful digest verification:
tar --list --gzip --file "$archive"
# Validate regular-member allowlist before extracting into owned scratch.
```

Reproduce native functional checks with a newly created 0700 private directory,
generated disposable identity, mode 0600 files and the argv in the assignment.
Compare recovered bytes exactly for empty/UTF-8-CRLF/large inputs; retain failed
decrypt output only in private quarantine and discard it after observing nonzero.
Record outcomes and metrics, never identities/plaintext. No real home credential
or existing private identity is a fixture.
