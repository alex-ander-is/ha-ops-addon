# 2026-10-04

- 6.  [PLANNED] Make HA Ops a thin Git interface for one native live filesystem tree
  - Product outcome: after installing or updating the App, the user works directly with current Home Assistant files and the configured Git repository. Differences between live files and Git are normal visible changes, not a setup blocker. The first-install and update experience use the same native workflow.
  - Confirmed amendments (2026-11-20): [Confirmed development decisions](docs/native-mvp-m00-reuse.md#confirmed-development-decisions) supersede conflicting original wording below, including the whole-file freshness and Apply merge/replace requirements in M02, M15, M23 and M25. Apply uses the approved Git patch, preserves unrelated edits, and reuses main's operation lock and HA safeguards. Qualify a local Git recovery snapshot with its permission manifest, checking `stash create` before custom snapshot assembly. The reuse table and M00 gate remain pending user review; no product implementation is authorized by this documentation update.
  - MVP boundary: one repository with Git data in the App's `/data` and the live HA files as its worktree; a recursive folder-selection tree; `.gitignore` plus the ordinary index; raw Git diffs; reviewed whole-file Save and Apply; Git history and explicit restore; a small Git-tracked UID/GID/mode manifest. Keep the HA-specific checks and recovery needed to perform those actions safely.
  - MVP completion: on a fresh installation or update, setup leaves live HA files untouched; selected files can be previewed and saved to the configured remote or applied from Git; unselected files remain untouched; conflicts and post-preview changes stop for a new decision; restart never replays an approval, push or live write. The shipped App has only this workflow.
  - Outside MVP: line or hunk selection, semantic or grouped device/registry diffs, guided conflict resolution, history reduction, ACLs and extended attributes, per-App restart optimization, migration of old 6.x state, a parallel legacy workflow, and a new general-purpose test framework. Do not add these to satisfy an MVP step.
  - Use Git as the authority for working-tree, index, commit and remote differences; file diffs, history, ordinary merges and reversions come from Git. HA Ops translates reviewed UI actions into Git operations and displays their results. Before adding custom diff, merge, history, branch or rollback machinery, establish which required behavior Git cannot provide and why an existing Git command or option is insufficient.
  - Keep one Git repository bound to the actual Home Assistant filesystem tree, with persistent metadata under `/data` and paths that retain their real live names. Connect the configured remote and branch. Initial repository setup or fetch must not check out, reset, clean, overwrite or delete live Home Assistant files. If the Git repository or configuration is unavailable, show an actionable setup error rather than inventing a second workflow.
  - On first start of the native version, discard HA Ops-owned auxiliary worktrees, scratch branches and abandoned background operation state if present. Their contents and unfinished status do not affect the new workflow. Do not delete live Home Assistant files, the configured remote branch, user-created Git refs or private browser authorization data as part of that cleanup. No old command or approval is replayed on startup or reconnect.
  - The primary new control is one expandable tree of live folders with recursive checkboxes and partial selection. Start with everything unchecked on a fresh installation and show included and excluded paths before confirmation. A checked folder defines which live paths participate in status, diff, Save and Apply. Changing selection does not change live files or silently stage, commit or apply them.
  - Combine the folder checkboxes, a reviewed `.gitignore` and the ordinary Git index: `.gitignore` keeps new files in excluded paths out of Git, while the index determines which existing files remain tracked. On exclusion, show the proposed ignore-rule change and any tracked paths to remove from the index (`git rm --cached` semantics); at the reviewed Save, remove only their index entries, never their live files. On re-inclusion, update the ignore rule and show the current live-versus-Git diff; add content and metadata only through a separately reviewed Save. Check the index against the selected paths before publication so an already tracked excluded file cannot slip through; enforce the selected-path boundary separately for Apply, since `.gitignore` does not limit live writes. Exclude known dedicated secret files by default and let the user exclude other files; the MVP does not inspect arbitrary mixed-content files for secrets.
  - Capture numeric UID/GID and the complete Unix mode (including special permission bits) for selected files and the parent directories needed to restore them; store an Etckeeper-style manifest with the corresponding file content in the same reviewed Git commit. The previous adapter exists only in the archive: reuse a small part if it fits this workflow, otherwise implement the minimal manifest anew. Do not add ACLs, extended attributes, metadata format evolution or another long-lived metadata source. A directory's stored mode and ownership describe how to restore that directory; creation permissions for future files also depend on the creating process's umask and are not inferred from a directory mode.
  - Excluding a folder never changes its live files or directories. A reviewed Save may remove its tracked content and current manifest entries from the new Git tree, while reachable earlier commits retain both. Re-including the folder captures its current live content and metadata as a new reviewed change; it does not silently reuse possibly stale historical records. An explicit restore from a selected historical commit reads that commit's content and matching manifest, restores only reviewed paths and required parent metadata, and leaves unrelated live paths untouched. Use reachable commit objects rather than reflog entries as the durable source of historical metadata. Keep the separate pre-Apply recovery point for interrupted live writes.
  - Keep Git objects and the ordinary index in HA Ops's persistent `/data`, with the worktree bound to the live paths visible inside its container. Load the configured remote tree into the index without updating the worktree. Repository-only documentation and tests remain in Git history and the index but are never checked out into the live HA tree. Scope status, staging and Apply to selected HA paths; an empty selection yields no operation, never an unscoped Git command. Do not use whole-tree `git add -A`, checkout or other commands that would treat absent repository-only files as live deletions or materialize them. Do not introduce a second managed copy of live configuration solely for comparisons.
  - HA Ops alone owns the repository's ordinary Git index; serialize its Git operations and do not add temporary or isolated indexes for the MVP. Preview is read-only. For Save, stage only the approved selection and verify the staged diff before committing. For Apply, recheck each selected live file against the approved Preview immediately before writing; if it changed, stop and show a fresh diff for new approval instead of merging the unreviewed change. Otherwise have Git apply only the approved change to selected live paths. Before a new operation or after a restart, inspect the index; resolve any uncertain prior publication first, then clear only HA Ops's abandoned staging without changing live files. Do not adapt the former isolated-index framework wholesale merely because it already exists.
  - The MVP selects whole files for Save and Apply; selecting individual lines or hunks is a later enhancement. Show Git's raw diff even when device or registry changes are hard to read: semantic grouping, summarization and registry-aware diff are outside the MVP and require a separate later decision. Save shows Git's exact live-versus-repository diff for the selected files, then stages and commits only the reviewed change. Publication uses the configured SSH/HTTPS remote, checks the expected remote value and reports uncertain outcomes truthfully; reconnect never retries a push. Preserve unrelated refs. Apply shows the selected Git revision's diff against live files, requires explicit confirmation, and never writes an unselected path. Git handles ordinary merge resolution; unresolved conflicts stop before live writes and are shown to the user for manual resolution.
  - Before coding the new Save/Apply path, document the exact Git command sequence with the one ordinary index. Check Git's documented effects for a remote-ahead Save, an Apply to a selected live file, conflict handling, and a live file changed after Preview. The sequence must preserve unselected remote and live paths, avoid writing conflict markers to live files, and stop on post-Preview changes. If Git commands alone cannot meet a required live-write boundary, identify the smallest HA-specific write step rather than building another diff or merge engine.
  - Historical reference for implementers: local branch `codex/archive-main-before-6x` preserves the previous main; `codex/archive-native-6-25` at `d1a10e58891f5f2231c4c86cbe76c410baa6d254` preserves unfinished work. Inspect them only for a specific technique relevant to this MVP; copy or adapt a small proven piece when simpler than fresh code, otherwise leave it in history. The archived workflow, states and tests are not acceptance requirements or an implementation template. Do not cherry-pick archived 6.x implementation into the MVP branch.
  - Keep only HA-specific responsibilities outside Git: authorization, safe command framing, managed-path and known-secret boundaries, backup freshness warning and explicit continuation, capacity checks, Home Assistant validation, service stop/start, and recovery of live writes when Git alone cannot restore uncommitted live content. Keep existing separate registry, MQTT, disk and deploy-key tools. If stopping Core makes ingress unavailable during Apply, provide the smallest independent status/recovery access needed for that operation. Do not create system backups automatically.
  - Define restart behavior for any HA Ops-managed operation state: refresh, App restart and update may show diagnostics, but cannot restore a previous approval, repeat Git publication or replay a live write. A failed Apply retains an explicit recovery point; successful validation returns the operation to its defined idle state.
  - Delivery sequence: (1) map existing Preview, Save and Apply to exact Git commands or justified HA-only safeguards; (2) implement the native repository binding and folder tree; (3) implement reviewed Save, Preview and Apply using Git results; (4) verify the touched workflow, restart, conflict and live-write recovery boundaries in isolated local fixtures; (5) remove obsolete execution paths and ship one native workflow. Each implementation unit gets a separate reviewable local commit. Do not reintroduce the old 6.x code merely to reuse its tests or infrastructure.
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
