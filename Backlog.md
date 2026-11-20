# 2026-10-04

- 6.  [PLANNED] Make HA Ops a thin Git interface for one native live filesystem tree
  - Product outcome: after installing or updating the App, the user works directly with current Home Assistant files and the configured Git repository. Differences between live files and Git are normal visible changes, not a setup blocker. The first-install and update experience use the same native workflow.
  - Recorded decisions (2026-11-20): [Confirmed development decisions](docs/native-mvp-m00-reuse.md#confirmed-development-decisions) are reflected in this task and schedule: one ordinary index, the existing UI/API lock, approved-patch Apply preserving compatible edits, and reuse of main's HA safeguards. The readable Git-tracked folder-selection document is authoritative; explicit historical Restore reproduces the selected files and metadata exactly. Qualify a local Git recovery snapshot with its permission manifest, checking `stash create` before custom snapshot assembly. The reuse table and M00 gate remain pending user review; this documentation update does not authorize product implementation.
  - MVP boundary: one repository with Git data in the App's `/data` and the live HA files as its worktree; a recursive folder-selection tree backed by one readable Git-tracked selection document; derived `.gitignore` rules plus the ordinary index; raw Git diffs with Git-provided intraline highlighting; file-checkbox Save and approved-patch Apply; Git history and explicit exact Restore; a small Git-tracked UID/GID/mode manifest. Keep the HA-specific checks and recovery needed to perform those actions safely.
  - MVP completion: on a fresh installation or update, setup leaves live HA files untouched; selected files can be previewed and saved to the configured remote or applied from Git; unselected files and compatible independent edits remain untouched. Save conflicts, an inapplicable Apply patch, or changed reviewed source/scope require a new decision; a whole-file fingerprint change alone does not invalidate ordinary Apply. Historical Restore has its own exact-target and freshness rules. Restart never replays an approval, push or live write. The shipped App has only this workflow.
  - Outside MVP: line or hunk selection, semantic or grouped device/registry diffs, guided conflict resolution, history reduction, ACLs and extended attributes, per-App restart optimization, migration of old 6.x state, a parallel legacy workflow, and a new general-purpose test framework. Do not add these to satisfy an MVP step.
  - Use Git as the authority for working-tree, index, commit and remote differences; file diffs, history, ordinary merges and reversions come from Git. HA Ops translates reviewed UI actions into Git operations and displays their results. Before adding custom diff, merge, history, branch or rollback machinery, establish which required behavior Git cannot provide and why an existing Git command or option is insufficient.
  - Keep one Git repository bound to the actual Home Assistant filesystem tree, with persistent metadata under `/data` and paths that retain their real live names. Connect the configured remote and branch. Initial repository setup or fetch must not check out, reset, clean, overwrite or delete live Home Assistant files. If the Git repository or configuration is unavailable, show an actionable setup error rather than inventing a second workflow.
  - On first start of the native version, discard only proven HA Ops-owned auxiliary worktrees, scratch branches and abandoned temporary state from the retired workflow. Do not delete live files, the configured remote branch, user refs, keys, private browser authorization, unresolved recovery snapshots or uncertain-publication evidence. Resolve uncertainty before clearing operation staging. No old command or approval is replayed on startup or reconnect.
  - The primary new control is one expandable tree of live folders with recursive checkboxes and partial selection. Start with everything unchecked on a fresh installation and show included and excluded paths before confirmation. A checked folder defines which live paths participate in status, diff, Save and Apply. Changing selection does not change live files or silently stage, commit or apply them.
  - Folder-selection authority: keep recursive inclusions/exclusions in one readable Git-tracked control document. Its pending working version lives under `/data`; confirmation may persist edits to that same document, but does not stage, commit, publish or write live HA files. Publish its reviewed version through Save with the matching ignore/index changes. Do not maintain another authoritative selection in options/state or reverse-engineer it from the index or arbitrary ignore rules. Derive the managed `.gitignore` rules from this document, preserving unrelated user rules; show discrepancies for review. A fresh installation stays unchecked until any existing Git selection is explicitly reviewed and confirmed. Restart may reload confirmed configuration, never operation approval. Resolve the document path/format and prove round trips in M10 before M11-M12.
  - Combine the folder checkboxes, a reviewed `.gitignore` and the ordinary Git index: `.gitignore` keeps new files in excluded paths out of Git, while the index determines which existing files remain tracked. On exclusion, show the proposed ignore-rule change and any tracked paths to remove from the index (`git rm --cached` semantics); at the reviewed Save, remove only their index entries, never their live files. On re-inclusion, update the ignore rule and show the current live-versus-Git diff; add content and metadata only through a separately reviewed Save. Check the index against the selected paths before publication so an already tracked excluded file cannot slip through; enforce the selected-path boundary separately for Apply, since `.gitignore` does not limit live writes. Exclude known dedicated secret files by default and let the user exclude other files; the MVP does not inspect arbitrary mixed-content files for secrets.
  - Capture numeric UID/GID and the complete Unix mode (including special permission bits) for selected files and the parent directories needed to restore them; store an Etckeeper-style manifest with the corresponding file content in the same reviewed Git commit. The previous adapter exists only in the archive: reuse a small part if it fits this workflow, otherwise implement the minimal manifest anew. Do not add ACLs, extended attributes, metadata format evolution or another long-lived metadata source. A directory's stored mode and ownership describe how to restore that directory; creation permissions for future files also depend on the creating process's umask and are not inferred from a directory mode.
  - Excluding a folder never changes its live files or directories. A reviewed Save may remove its tracked content and current manifest entries from the new Git tree, while reachable earlier commits retain both. Re-including the folder captures its current live content and metadata as a new reviewed change; it does not silently reuse possibly stale historical records. Explicit historical Restore has a separate Preview and confirmation: it replaces the selected files with the exact content and matching manifest attributes from the chosen reachable commit, including reviewed deletions, and restores required parent metadata. It preserves unselected live paths, but does not preserve newer edits inside a selected file. If a selected Restore input changes after its Preview, require fresh review. Reuse the same authorization, backup, capacity, service, validation and recovery safeguards; this is a distinct write policy, not another recovery engine. Never rely on reflogs for durable historical metadata. Keep a separate current pre-write recovery point.
  - Keep Git objects and the ordinary index in HA Ops's persistent `/data`, with the worktree bound to the live paths visible inside its container. Load the configured remote tree into the index without updating the worktree. Repository-only documentation and tests remain in Git history and the index but are never checked out into the live HA tree. Scope status, staging and Apply to selected HA paths; an empty selection yields no operation, never an unscoped Git command. Do not use whole-tree `git add -A`, checkout or other commands that would treat absent repository-only files as live deletions or materialize them. Do not introduce a second managed copy of live configuration solely for comparisons.
  - HA Ops alone owns the ordinary Git index; serialize operations through main's existing UI/API lock and do not add application-managed isolated indexes or auxiliary worktrees for the MVP. Preview is read-only. For Save, stage only the approved selection and verify the staged diff before committing. Immediately before ordinary Apply, recheck its reviewed source/scope and the applicability of the exact approved patch. Have Git apply that patch only to selected paths, preserving compatible independent edits in those files. Do not reject solely because a selected file changed elsewhere. If the patch cannot apply, stop without partial hunk application or conflict markers and show a fresh diff. No merge/rebase or custom matching algorithm is part of ordinary Apply. Before another operation or after restart, inspect the index, resolve uncertain prior publication first, then clear only abandoned operation staging without writing live files or permissions.
  - The MVP uses file checkboxes for Save/Apply; selecting individual lines or hunks is deferred. A file checkbox approves that file's reviewed patch, not wholesale replacement of its current bytes. Show Git's raw diff and Git-provided intraline highlights; semantic grouping/summarization and registry-aware diff remain outside MVP. The ordinary approved patch is the Apply input; word diff is presentation only. Save stages and commits only the reviewed selected change. Publication uses configured SSH/HTTPS, checks the expected remote value, preserves unrelated refs and reports uncertainty truthfully; reconnect never retries a push. Save's ordinary merges, if needed for remote-ahead handling, use Git and are proved separately; they are not the ordinary Apply path.
  - Before coding Save/Apply, document exact native Git sequences with the one ordinary index for remote-ahead Save, approved-patch Apply, additions/deletions and refusal. Prove compatible post-Preview edits in the same file and changes in unselected files are preserved; prove changed reviewed source/scope or an inapplicable patch require new review without live conflict markers. Qualify the Git recovery snapshot/stash candidate and exact historical Restore separately. If Git alone cannot satisfy a live-write boundary, identify the smallest required HA-specific step rather than build a diff/merge engine.
  - Reuse sources: inspect the working 2.6.5 baseline on local `main` as well as `codex/archive-main-before-6x` and the unfinished `codex/archive-native-6-25` at `d1a10e58891f5f2231c4c86cbe76c410baa6d254`. Reuse unchanged code, adapt a focused part, or copy a proven technique when it fits the native workflow. The archived workflow, states and tests are not acceptance requirements or an implementation template; do not cherry-pick the archived 6.x implementation wholesale.
  - Keep only HA-specific responsibilities outside Git: authorization, safe command framing, managed-path and known-secret boundaries, backup freshness warning and explicit continuation, capacity checks, Home Assistant validation, service stop/start and scoped live-write recovery. Keep existing separate registry, MQTT, disk and deploy-key tools. First verify the actual App's existing ingress/status/recovery behavior during Core stop in an isolated HA lab, including an open page, reload and reconnect. Add independent authenticated status/recovery access only if this proves a gap; otherwise reuse existing access and add no listener, enrollment or second UI. Do not stop production Core to make this check. Do not create system backups automatically.
  - Define restart behavior for any HA Ops-managed operation state: refresh, App restart and update may show diagnostics, but cannot restore a previous approval, repeat Git publication or replay a live write. A failed Apply retains an explicit recovery point; successful validation returns the operation to its defined idle state.
  - Delivery sequence: (0) complete the architect's reuse decision table below and obtain the user's decision before implementation; (1) map existing Preview, Save and Apply to exact Git commands or justified HA-only safeguards; (2) implement the native repository binding and folder tree; (3) implement reviewed Save, Preview and Apply using Git results; (4) verify the touched workflow, restart, conflict and live-write recovery boundaries in isolated local fixtures; (5) remove obsolete execution paths and ship one native workflow. Each implementation unit gets a separate reviewable local commit. Do not reintroduce the old 6.x code merely to reuse its tests or infrastructure.
  - M00 — architect's reuse gate, before M01 or product code: first list the MVP's abstract problems and required behavior without assuming a new implementation. For each problem, inspect relevant current `main` code, both archive branches, native Git facilities, suitable libraries and existing examples. Include existing HA Ops recovery, permission handling, Supervisor/backup checks, reactive UI patterns and public interfaces where relevant. Give the user a compact table with the problem, exact existing source or Git/library capability, fit and gaps, decision (`reuse unchanged`, `adapt`, `borrow pattern`, or `write new`), and the reason and expected work. Prefer reuse, including focused copy/paste, unless a concrete incompatibility makes it costlier or unsafe. Do not write new product code until the user has reviewed the table and agreed to the proposed reuse versus new-work decisions. If implementation uncovers another conceptual mechanism, add its row and resolve it before building it; do not repeat this inventory for individual classes or glue code.
  - Small-step schedule: the following are dependency-ordered slices targeting 15–25 minutes of focused work each, not separate top-level projects or mandatory commits. M00 is the preceding architecture gate; M01–M02 are command-design slices; the others should leave a narrow, inspectable code change. Group adjacent slices into one reviewable commit when they form one behavior. If a slice cannot finish within 25 minutes, record the concrete blocker and split its remaining work before continuing; do not expand it into a multi-hour subtask. These M labels distinguish this MVP from archived 6.1–6.25 work.
    - M01: Document Git commands for repository binding, fetch, selected-path status and raw diff; identify the live-write effects of each command.
    - M02: Document selected-file Save, approved-patch Apply, additions/deletions and remote-ahead Save sequences. Prove compatible edits survive and an inapplicable patch refuses safely; qualify Git snapshot/stash primitives and distinguish exact historical Restore from ordinary Apply.
    - M03: Add one Git command runner with explicit `/data` Git directory, live worktree and argument-list invocation; no shell-built commands.
    - M04: Open or initialize the persistent repository without creating a `.git` file or checking out content in the live tree.
    - M05: Fetch the configured remote branch and expose its commit ID without moving live files or unrelated refs.
    - M06: Validate selected paths against managed roots, symlinks and Git pathspec interpretation before any Git operation.
    - M07: Expose a read-only directory listing for the allowed live roots, with no file-content scan.
    - M08: Render an expandable Vaadin folder tree from that listing; no mutation yet.
    - M09: Add recursive folder checkboxes and partial-selection display, starting with no selection.
    - M10: Define the readable Git-tracked selection document and persist only its confirmed working version under `/data`; it alone is authoritative. Prove reload/round trips, empty fresh-install defaults and no staging/commit/live write from checkbox changes or confirmation.
    - M11: Derive and preview managed `.gitignore` rules from that selection document, including default dedicated-secret exclusions; preserve unrelated rules and review discrepancies rather than infer selection from them.
    - M12: Compare tracked index paths with the authoritative selection document and preview exact `git rm --cached` removals without touching live files; include selection/ignore/index changes in reviewed Save.
    - M13: Return selected tracked-file changes and raw diffs using Git, including additions, modifications and deletions already known to Git.
    - M14: Include selected new, untracked live files in Preview using Git's status and diff facilities without staging them.
    - M15: Bind Preview to its source commit, confirmed scope, selected files and approved patch, keeping it read-only. Reject changed reviewed inputs; ordinary Apply must not refuse solely for compatible independent live edits. Exact historical Restore uses its separately reviewed live-input identities.
    - M16: Show raw Git diff with Git-provided intraline highlights and file-checkbox Save/Apply choices in Vaadin, without semantic grouping or hunk controls; the checkbox approves the reviewed patch, not complete-file replacement.
    - M17: Capture selected files' and required parents' numeric UID, GID and full mode in the minimal manifest format.
    - M18: Load the reviewed remote tree into the ordinary index and stage only approved file, selection-document, ignore-rule and manifest changes.
    - M19: Compare the staged Git diff with the approved selection, then create the local Save commit with the correct remote parent.
    - M20: Push that commit non-forcibly to the expected remote branch; stop if its value changed.
    - M21: Reconcile an uncertain push result and abandoned stage after restart without replaying publication or changing live files.
    - M22: Connect one existing Apply admission check at a time to the selected paths; repeat for authorization, backup, capacity and HA preflight.
    - M23: Immediately before ordinary Apply, verify the reviewed source/scope and exact patch applicability. Preserve compatible edits in selected files and changes in unselected paths; an inapplicable patch or changed reviewed source/scope requires a fresh Preview.
    - M24: Capture current pre-write bytes, existence and matching file/parent metadata for the operation's write set in the qualified local Git recovery snapshot; retain it through validation and explicit failure resolution.
    - M25: Use Git to apply only the approved patch and reviewed deletions to selected paths, preserving compatible independent edits. No whole-file replacement, merge/rebase or live conflict markers in ordinary Apply.
    - M26: Restore selected file and parent metadata from the same Git revision as the content.
    - M27: Connect main's HA validation and service stop/start checks around Apply; first verify existing ingress/status/recovery availability in the isolated lab. Add a separate authenticated recovery channel only for a demonstrated gap.
    - M28: On interrupted Apply, expose recovery from its point without repeating the approval or live write on restart.
    - M29: List reachable Git commits and display a chosen commit's raw diff; no separate history database.
    - M30: Provide separate Preview/confirmation for exact historical Restore of selected files and matching metadata, including reviewed deletions. Recheck selected live-input identities and require new review if they changed; reuse Apply's HA safeguards/recovery, preserve unselected paths and clearly explain replacement of newer edits inside selected files.
    - M31: Delete only known HA Ops-owned auxiliary worktrees, scratch refs and abandoned state when present; no migration or live-file cleanup.
    - M32: Switch one public Preview, Save, Apply or restore API action to the native path per slice; repeat until none uses the old workflow.
    - M33: Switch one touched Vaadin action to the native API per slice; repeat until no old control remains visible.
    - M34: Remove one confirmed-unreachable legacy execution cluster per slice; repeat until the old workflow has no entrypoint, while keeping unrelated tools.
  - Use isolated local fixtures for verification. Do not use live HA as a test environment or perform production push, activation, release, version bump or tag without a separate explicit request. Preserve the safety checks that remain necessary for HA even when Git supplies the file operation.

# 2026-10-03

- [DONE 2.3.2] Bug
  - До миграции на реакитвный UI секция Git Access показывала понятный текст о выбранном ключе. Для generated она также показывала публичный ключ, инструкцию добавить его в GitHub Deploy Keys с правом записи и кнопку Regenerate Deploy Key. После миграции в секции остались сырое значение generated и кнопка Generate Deploy Key; публичный ключ и пояснения исчезли. Это регрессия интерфейса, а не задуманный вид секции.
  - Сделай ровно так, как было до реактивного интерефейса.

- [DONE 2.3.3] Bug
  - HA без свежего бекапа.
  - Жму [Preview Git to HA]
  - Процесс останавливается с [ERROR] и предложением продолжить через [Acknowledge & Proceed]
  - Жму в браузере перезагрузить страницу
  - В интерфейсе больше нет строки с ошибкой, но состояние всё ещё ERROR
  - Ожидаемое поведение как и до обновления вкладки:
    - Бедж [WARNING]
    - Сообщение No fresh system backup found within 24 hour(s)
  - Отдельное пожелание: Замени состояние ERROR на WARNING и всё соответствующее: беджики, тексты, итд. Идея в том, что это по дизайну фичи более не является ошибкой, а лишь предупреждением.

- [DONE 2.4.0] Bug
  - Preview Git to HA сначала долго проверяет diff, а лишь потом наличие бекапа — это избыточная UX задержка
  - Ожидаемое состояние: сервер сразу отдаёт признак наличия некапа и если его нет, не теряет время на diff рутину
  - Риски: Между [Preview Git to HA], [Apply Git to HA] и [Acknowledge & Proceed] может быть большая разница во времени. Поэтому надо проверять наличие свежего бекапа на нескольких этапах.

- [DONE] Task
  - Создай агентное правило для HA Ops, что функциональные части должны изначально дизайниться как компоненты для переиспользования. Точно так же, как существуют vaadin-button, vaadin-checkbox, итд., должны существовать компоненты для status-badge / backup-warning-badge и похожих. Если агент не уверен, можно переспросить у пользователя.

- [DONE 2.4.1] Bug
  - Стили беджей [ERROR] в title-row и в backup-warning явно разные
  - Приведи к одному компоненту по стилю из title-row
  - Проверь всё приложение HA Ops, везде беджи должны быть из одного компонента

- [DONE] Task
  - Проверь всё приложение на наличие кастомных стилизаций, которые можно заменить компонентами. Дай план замены к одобрению.

# 2026-10-01

- [DONE 2.2.0] Proceed with Git to HA without backup
  - Persona should be able to proceed with additional step of confirmation
    - When there is no Backup
      - The following messange on the same line as where the button [Apply Git to HA] is located will be displayed:
        - `[ERROR] No fresh system backup found within 24 hour(s)`
      - Following buttons: [Acknowledge & Proceed] [Retry Git to HA]
        - The button [Retry Git to HA] replaces disabled [Apply Git to HA]
        - While [Retry Git to HA] means re-check the presence of fresh backup and proceed immediately if the backup is fresh now
  - [Acknowledge & Proceed] will bypass the requirement to have a fresh backup
    - In this case there is no need to double check the freshness of backup as persona action already acknowledges the impact
  - No [Cancel] button is needed, persona can simply ignore furhter steps.

- [DONE] Revisit tests
  - It takes around a minute to perform all 500+ tests
    ```
    % g pf
    Running HA Ops tests before push...
    Running parallel test group...
    =============================================================== test session starts ===============================================================
    platform darwin -- Python 3.9.6, pytest-8.4.2, pluggy-1.6.0
    rootdir: /Users/purportex/Work/HA/ha-ops-addon
    plugins: anyio-4.12.1, xdist-3.8.0
    10 workers [534 items]
    ........................................................................................................................................... [ 26%]
    ........................................................................................................................................... [ 52%]
    ........................................................................................................................................... [ 78%]
    .....................................................................................................................                       [100%]
    ============================================================== 534 passed in 54.48s ===============================================================
    Everything up-to-date
    ```
  - Revisit all tests, make groups and figre out whether there are obsolete, redundant or repetitive tests
    - Potentially get rid of duplicated or useless ones.
  - Consider to run more of them in parallel if possible.

- Bug: Collapsing and refreshing the page when clicking the checkbox
  - Steps to repro:
    - Click on [Git to HA]
    - Expand any of the file in Change List
    - Click on checkbox next to expanded file
  - Observed:
    - Expanded file collapsed
    - Page refreshes
  - Expected:
    - Expanded file remains expanded
    - No visible refresh
    - UI persists as-is with no visible difference, except
      - Checkbox status
      - Confirmation button
      - Log status potentially

# 2026-09-30

- [DONE] Managed Targets
  - Persona should observe the explanation of the section and what's the impact between abstract choices
  - The table is
    - inside the section and is collapsible the same way as DIFFs inside the Change List
    - Is collapsed by default
    - Persona can expand and collapse the section
    - Reload of the page would serve collapsed section
      - No need to remember the state between
        - sessions / reloads
        - multiple tabs or windows
