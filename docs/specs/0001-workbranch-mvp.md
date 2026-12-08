# 0001 Workbranch MVP Spec

## Goal

Workbranch creates AI-friendly task workspaces for one repo or many independent Git repositories.

It keeps every repo as a normal Git repo, then uses `git worktree` so one task folder can contain linked worktrees for all configured repos.

```text
fullstack
├── .workbranch.config
├── _base
│   ├── frontend
│   └── backend
└── login
    ├── frontend
    └── backend
```

Run the AI agent from the task folder:

```bash
cd fullstack/login
codex
```

## Config

The config file is `.workbranch.config` in the project root.

```text
PROJECT_NAME fullstack
MAIN_WORKTREES_DIR _base
BRANCH_PREFIX feature
IDE open -na Cursor --args --new-window
TERMINAL open -a Warp
TASK_SETUP sh scripts/workbranch-setup.sh

REPO frontend git@github.com:example/frontend.git master
REPO backend git@github.com:example/backend.git feature/cpq

REPO_SETUP frontend pnpm install
REPO_SETUP backend ./gradlew dependencies
```

Format:

```text
IDE <command>
TERMINAL <command>
TASK_SETUP <command>
REPO <name> <git-url> <base-repo-branch>
REPO_SETUP <repo> <command>
```

Rules:

- `PROJECT_NAME` must be a safe directory name.
- `MAIN_WORKTREES_DIR` must be a safe directory name.
- `BRANCH_PREFIX` is retained for compatibility with explicit task keys that do not use the conventional `type-detail` form. New interactive setup does not ask for it; config writing keeps `BRANCH_PREFIX feature` as an internal compatibility default.
- `PREFERRED_LANGUAGE` is obsolete. Older configs that still contain it load without error, the value is ignored, and the next config write drops the line. Generated task guidance is always English.
- `IDE` is optional. It stores one project-level IDE launch command text after the directive.
- `TERMINAL` is optional. It stores one project-level terminal launch command text after the directive.
- `TASK_SETUP` is optional. It stores one project-level command text after the directive.
- `REPO` requires name, URL, and base repo branch.
- `REPO_SETUP` is optional. It references an existing repo name and stores one repo-level command text after the repo name.
- Repo names must be unique safe names.
- Git URLs and branch names must be non-empty and contain no whitespace.
- Config values are split on whitespace except `IDE`, `TERMINAL`, `TASK_SETUP`, and `REPO_SETUP`, which preserve command text.
- The file is not a shell script.
- Safety: `.workbranch.config` is trusted project configuration. Running `workbranch add <task>` executes configured setup commands with `sh -c`; running `workbranch ide <task>` or `workbranch terminal <task>` executes configured tool commands with the resolved path appended. Review configs from untrusted projects before running those commands.

## Branch names

Task folder names and Git branch names are separate values.

The recommended task identity is `type-detail` for the task folder. Each repo derives its default task branch from that task identity and the repo's configured base branch.

```text
task type feat / detail login + base master      -> task folder feat-login -> default branch feat/login
interactive task name task1 + shared base feature/cpq -> task folder feature-cpq-task1 -> default branch feature/cpq-task1
interactive add login         + base master      -> task folder feat-login -> default branch feat/login
non-interactive task login    -> task folder login      -> legacy default branch feature/login
base repo branch feature/cpq  + non-interactive task1   -> legacy default branch feature/cpq-task1
task folder feat-login        + override tk/login       -> chosen branch tk/login
```

Rule:

- `workbranch add` with no positional task asks for task type and detail name on `main`/`master`-style bases, then derives task folder `<type>-<detail>`. When every repo shares the same parent feature base, it asks only for task name and derives the folder by replacing `/` in the resulting branch with `-`.
- Interactive `workbranch add <detail>` enters the same base-aware task identity flow, using `<detail>` as the editable default: Task detail name on `main`/`master`-style bases, or Task name on a shared parent feature base.
- `workbranch add <task>` that starts with a known type followed by `-` is accepted as a direct conventional task key; the detail is everything after the first `-`.
- For conventional task keys, repos on `main`/`master`-style bases default to `<type>/<detail>`. Repos on parent feature bases such as `feature/cpq` or `feat/cpq` default to `<base-branch>-<detail>`.
- Non-interactive `workbranch add <task>` values without the conventional `type-` prefix keep the legacy default rule for script compatibility: parent feature base branches become `<base-branch>-<task>`, otherwise the default is `<BRANCH_PREFIX>/<task>` with `feature` as the compatibility fallback.
- Task command arguments may include a completion-added trailing `/`; commands normalize that trailing slash before validation. Embedded slashes and path-like task arguments are still invalid.
- A task folder that is being created cannot start with `.`: commands that find task workspaces skip dot-prefixed folders. `workbranch add` and `workbranch checkout` reject such a name.
- Chosen branches are validated with `git check-ref-format --branch`; whitespace is not supported.
- Chosen branches are persisted in `<task>/.workbranch.task` as `REPO_BRANCH <repo> <branch>` lines so later commands use the real branch.
- Existing task workspaces without metadata keep working by falling back to the current task worktree branch, then the default rule.

Git operation internals are defined in [`docs/git-operations.md`](../git-operations.md).

## Commands

### `workbranch config`

Create or update config without cloning repos.

If `.workbranch.config` or legacy `.tasktree.config` / `.monotree.config` already exists in the current project, load it, then prompt for the project name, main worktrees directory, IDE command, terminal command, each repo's base branch, and each repo-level setup command. Press Enter to keep the current value. Type `--clear` at a tool or repo setup prompt to remove that command. For a repo without a setup command, the setup prompt takes its default from the lockfiles in `_base/<repo>`, as described under `workbranch init`.

Changing a repo base branch in the full `workbranch config` flow updates config and, for existing `_base/<repo>` worktrees, fetches `origin`, checks out the selected base branch, and pulls it with `--ff-only`. `workbranch config` does not clone, move, or rename existing worktrees. Existing `BRANCH_PREFIX` values are preserved silently; it is no longer an interactive setting. Changing `MAIN_WORKTREES_DIR` is allowed only before base worktrees exist. Once matching base worktrees exist, `workbranch config` rejects that change.

Existing project-level `TASK_SETUP` values remain supported for `workbranch add` and are preserved by `workbranch config` unless another explicit flow clears or migrates them. `workbranch config ide` and `workbranch config terminal` update only the matching tool command.

When a base branch changes after repos are cloned, `workbranch config` preflights each existing base worktree for a clean state and no rebase in progress before changing checkout state. Missing base worktrees are still handled by later `workbranch init`.

### `workbranch config base`

Update only repo base branch settings. For existing `_base/<repo>` worktrees, this uses the same fetch, checkout, and `--ff-only` pull behavior as full `workbranch config`, so subsequent `workbranch add` uses the selected base branch without a preflight mismatch.

### `workbranch config --rewrite`

Rewrite `.workbranch.config` or legacy `.tasktree.config` / `.monotree.config` to the current `.workbranch.config` format without prompts and without cloning repos.

If no config exists, run interactive config setup:

1. Ask for target directory, default `.`.
2. Ask for project name, default `fullstack`.
3. Ask for main worktrees directory, default `_base`.
4. Explain that new tasks are created with `workbranch add`, which asks for task type and detail name, derives folder `type-detail`, then suggests each repo's task branch from that repo's configured base branch.
5. Ask for one or more repos: name, Git URL and base branch for this repo. For config-only setup, also ask for an optional repo-level setup command here; no repo is cloned yet, so its default is `3) no setup command`. `workbranch init` asks for setup commands after cloning instead.
6. For config-only setup, ask for optional IDE and terminal commands from presets or custom input.
7. Write `.workbranch.config` with `BRANCH_PREFIX feature` retained as a compatibility default.

### `workbranch init`

Initialize main worktrees from config.

- If `.workbranch.config` exists in the current directory, read it and clone each repo into `_base/<repo>` on its base repo branch. Legacy `.tasktree.config` / `.monotree.config` are also accepted by `workbranch init` and can be rewritten with `workbranch config`.
- If `.workbranch.config` does not exist, run interactive setup, then clone repos. After successful cloning from this interactive setup, ask for each repo's setup command and rewrite `.workbranch.config`. The setup prompt labels each preset with its stack, `1) [typescript] pnpm install`, `2) [python] uv sync` and `3) no setup command`, saves any other input as a custom command, and takes its default from the lockfiles in `_base/<repo>`: `pnpm-lock.yaml` selects `1`, `uv.lock` selects `2`, both select `pnpm install && uv sync`, and neither selects `3`. EOF at a setup prompt skips only the remaining setup questions and keeps the project and the answers given so far; as after EOF at the first-task prompt, the later prompts still follow. Then ask whether to add the first task. Accepting enters the same task creation flow as `workbranch add`; EOF or a declined answer leaves the initialized project without creating a task. After the first-task prompt or task creation finishes, ask for optional IDE and terminal commands from presets or custom input and rewrite `.workbranch.config` with those settings.
- If cloning fails, remove paths created by the failed command.

### `workbranch path <task>`

Print the absolute task workspace path. With `--repo <repo>`, print the absolute path for one task repo worktree. This command writes only the path to stdout so it can be used in scripts. It never emits the banner, section titles, or ANSI color controls.

### CLI display and color

Interactive terminal output may use ANSI color, a compact help/init banner, and section markers for readability. Non-TTY output is plain by default. `NO_COLOR` disables ANSI/color/banner enhancement and takes precedence over `WORKBRANCH_COLOR=always`. `WORKBRANCH_COLOR` accepts `auto`, `always`, or `never`.

Examples in this spec show the plain output shape. Enhanced terminal output may render section headings with `➤` and color status labels, but command semantics and machine-sensitive outputs such as `workbranch path` remain unchanged.

### Platform support

Core commands support macOS, Linux, and WSL. Operational commands fail on unsupported platforms before project parsing with `unsupported platform: <platform>; workbranch supports macOS, Linux, and WSL`. `help` and `version` remain available on unsupported platforms.

Tool app launcher commands are macOS-only: `finder`, `ide`, and `terminal`. Tool-specific config commands are also macOS-only: `config ide` and `config terminal`. Full `config` and `init` remain available on Linux/WSL and skip tool app prompts.

### `workbranch finder <task>` / `workbranch ide <task>` / `workbranch terminal <task>`

`finder` opens the task root folder by default and one repo folder with `--repo <repo>`. `ide` runs the configured command once per matching task repo worktree by default. `terminal` opens the task root once by default so agent sessions can see `AGENTS.md`, and every repo. With `--repo <repo>`, both `ide` and `terminal` run only for that repo and append the resolved repo path as the final argument. Tool launchers do not modify repositories.

Built-in macOS IDE app presets store `open -na <App> --args --new-window` for VS Code-like apps so each matching repo path opens in a separate IDE window instead of being folded into an existing workspace. `IDE open -a Cursor`, `IDE open -a "Antigravity IDE"`, `IDE open -a "Visual Studio Code"`, and `IDE open -a Windsurf` are normalized to the matching `open -na ... --args --new-window` command at launch time. At launch time the VS Code-family presets (Cursor, Antigravity IDE, Windsurf, Visual Studio Code) prefer the CLI bundled in the installed app (`<App>.app/Contents/Resources/app/bin/<cli> --new-window <repo-path>`, found under `/Applications` or `~/Applications`) so an already-open repo window is focused, and activate an already-running IDE with `open -a <App>.app` after the CLI's helper instance exits; the stored `open -na` command runs only when no bundled CLI is found. See `docs/usage.md` and `docs/plans/0058-ide-launcher-focus-existing-window-bundled-cli.md`. The Zed preset (`open -na Zed`) runs Zed's bundled CLI as `Zed.app/Contents/MacOS/cli --classic <repo-path>` once per task repo, so each repo opens in its own Zed window (a window whose project root is that repo is focused; a window opened at the task root does not match). `--classic` is hidden from `zed --help` but accepted by Zed's CLI (verified with Zed 1.23.2); the stored `open -na Zed` command runs only when no bundled CLI is found. Tern (`open -a Tern`) is preset 8 and opens each repo path as a tab in the running Tern window; custom command and clear follow as 9 and 10.

### `workbranch list` / `workbranch list --json`

Show configured repos, base branches, current branches, and registered task workspaces. JSON schema 2 exposes project/root/baseRepos/tasks; each task contains name/path/notiCount/repos. Each task repo also carries `recentCommits`: up to three of the task's own commits (`<base HEAD>..HEAD`, newest first) as `{subject, at}`; it is empty when the task has none or the base commit is unknown, and older CLIs omit it. There are no brief-derived fields or stage/progress fallback. Runtime sessions are read through `workbranch runtime --json` independently of Git status. Stale or partial worktrees remain diagnostic concerns for doctor/status flows.

`baseRepos` reports every configured base repository in configuration order, including missing or unreadable repositories. Older CLI documents may omit the array; Companion normalizes omission to `[]`. Every emitted base row has these ten required fields, as defined in `packages/contract/schema/workbranch-list.schema.json`:

| Field | Meaning |
| --- | --- |
| `name` | Configured repository name. |
| `baseBranch` | Configured base branch. |
| `branch` | Current branch; empty when detached, missing, or unavailable. |
| `present` | Whether the configured path was confirmed as the actual Git worktree root, not a bare repository or an ancestor repository. |
| `dirty` | Whether porcelain status contains changes. |
| `changedFiles` | Non-negative porcelain status line count, using the same rule as task repositories. |
| `remoteAvailable` | Whether `refs/remotes/origin/<baseBranch>` resolves to a commit. |
| `ahead` / `behind` | Non-negative commit counts comparing HEAD with that cached remote-tracking commit, not the current branch's upstream. |
| `inspectionError` | `null`, `"invalid-worktree"`, or `"git-read-failed"`. |

Reads do not fetch. Confirmed missing worktrees use `present:false` and `inspectionError:null`; a confirmed absent remote ref uses `remoteAvailable:false` and zero difference counts. Invalid worktree paths and unexpected Git inspection failures remain local to their base row. They preserve `name`/`baseBranch`, reset unavailable Git facts to empty/false/zero sentinels, and set `inspectionError`; consumers must show an unavailable state rather than interpreting those sentinels as CLEAN or synchronized. `present` stays true on later inspection failure only if worktree-root validation succeeded. A base-row inspection error alone does not fail the project document, suppress otherwise registered tasks or healthy sibling rows, or add a project error to the `list --global --json` wrapper's `errors` array. Malformed project configuration/root failures retain existing project-level error handling. A registered root the wrapper cannot enter still gets a non-empty `message`: `project root not found; update or remove it in <registry path>` only when the system reports the path absent (no such file, or a non-directory on the path, for example after the project folder moved); any other failure, such as a permission error on the root, a parent directory or a symlink target, gives `project root is not accessible`.

Companion counts successfully loaded projects that contribute either task rows or base repository rows; task totals remain task-only. Its PULL/PUSH/CHECK labels are non-interactive guidance based on the cached facts, not execution guarantees. Dirty + behind advises CHECK before PULL; inspection failures advise CHECK.

### Notifications and workspace guidance

`workbranch add` creates generated `AGENTS.md`, `.workbranch.task` and the notification inbox outside repository worktrees. `add` and `checkout` also link each product agent config `<project>/docs/agents/*.md` into `<task>/docs/agents/` as a relative symlink without replacing existing entries, and `remove` deletes only those links. Generated guidance explains workspace/repository boundaries and contains no status-reporting protocol. `workbranch noti add|list|clear` remains available. Legacy brief data and guidance are removed by explicit agent-runtime migration; ordinary Git safety preflights remain unchanged.

### `workbranch status`

Show base commit position versus its cached remote-tracking branch, task commit position versus local base, clean/dirty state, and the next suggested action.

```text
[*] Base worktrees
    repo        branch           commit     remote  status    next
    frontend    master           a1b2c3d4e  -1      clean     pull
    backend     master           f6e7d8c9a  0       untracked -

[*] Task workspaces
[*] login
    repo        base       task       diff  status    next
    frontend    a1b2c3d4e  f6e7d8c9a  +3    clean     land
    backend     a1b2c3d4e  a1b2c3d4e  0     modified  -

[*] Next
    pull    base is behind remote: workbranch pull
    push    base has commits not in remote: workbranch push
    land    task has commits not in base: workbranch land <task>
    update  task is behind base: workbranch update <task>
```

When a task and its base have both moved (the `diff` column shows `±<base>/<task>`), `next` shows the combined sequence `update -> land`: update the task from base first, then land it.

### `workbranch add [<task>] [--from <ref>]`

Create one task workspace with one linked worktree per repo. Without `<task>`, prompt for task type and detail name and derive the recommended `type-detail` task key.

For each repo:

1. Ensure `_base/<repo>` exists and is clean.
2. Show the repo's configured base branch, then prompt for the task branch name, defaulting from the branch naming rule above.
3. Fail if the chosen local or remote task branch already exists. Local task branches can be deleted with `workbranch remove <task>` before adding again; remote-only task branches must be deleted or renamed outside workbranch, or worked on with `workbranch checkout <branch>`.
4. Create the task directory and write `<task>/.workbranch.task`.
5. Create a new local task branch from the base branch, or from the resolved `--from` source ref when provided. Bare `--from feat/x` prefers `origin/feat/x`; explicit `origin/feat/x`, `refs/...`, `HEAD`, and existing local refs are also accepted.
6. Create a linked worktree at `<task>/<repo>`.
7. Run configured repo-level setup commands. If no repo setup ran and the operation is not repo-filtered, run project-level `TASK_SETUP` when configured.

If any repo fails, roll back paths and branches created by the command.
If any setup command fails, keep created worktrees and tell the user the exact failed setup context, setup directory, and setup command. The user can fix setup with `workbranch config`, then rerun the command shown in the failure output or remove and add the task again.

The project-level setup command runs from the project root with these environment variables:

```text
WORKBRANCH_PROJECT_ROOT
WORKBRANCH_TASK
WORKBRANCH_TASK_DIR
WORKBRANCH_BASE_DIR
WORKBRANCH_REPOS
```

Repo-level setup commands run from `<task>/<repo>` with the same variables plus:

```text
WORKBRANCH_REPO
WORKBRANCH_REPO_DIR
WORKBRANCH_BASE_REPO_DIR
```

Safety: `.workbranch.config` is trusted project configuration. Setup commands are executed with `sh -c`.

### `workbranch checkout <branch> [<task>]`

Create one task workspace on a branch that already exists on origin. `<branch>` accepts an optional `origin/` prefix. Without `<task>`, the task folder is `<branch>` with `/` replaced by `-`; the command fails and asks for `<task>` when that is not a valid task folder name. The command does not prompt.

1. Fail if `<task>` is given but empty or starts with `.`, or if the task directory exists.
2. For each repo, fail preflight if `_base/<repo>` is missing, if `<branch>` is the repo's configured base branch, or if a local branch named `<branch>` already exists.
3. For each repo, fetch origin and ask origin whether exactly `refs/heads/<branch>` exists. A `refs/remotes/origin/<branch>` ref without the branch on origin is stale and fails preflight with the command that drops it.
4. Fail if no repo has the branch on origin.
5. In repos without the branch on origin, require `_base/<repo>` to be clean and on its configured base branch.
6. Create the task directory, failing if it appeared since step 1, and write `<task>/.workbranch.task` with `<branch>` for every repo.
7. In repos with the branch on origin, create a local `<branch>` that tracks `refs/remotes/origin/<branch>`, failing if the upstream cannot be set. In the others, create `<branch>` from the base worktree HEAD.
8. Create a linked worktree at `<task>/<repo>`.
9. Run configured setup commands as `workbranch add` does.

If initialization or any repo fails, roll back the paths and branches this command created; a branch or directory created by another process in the meantime is left in place. Setup failures keep the created worktrees, as in `workbranch add`.

### `workbranch pull`

Update base worktrees from remote base branches.

For each repo:

```bash
cd _base/<repo>
git pull --ff-only origin <base-branch>
```

Fails if any base worktree is dirty.

### `workbranch upstream [--from <ref>]`

Merge origin's main branch into local base worktrees. `pull` updates a base from its own remote branch; `upstream` updates it from the main branch the base was cut from, for example `master` into `feature/cpq`.

The main branch is origin's default branch, as origin reports it, unless `--from <ref>` names another source.

For each repo:

```bash
cd _base/<repo>
git fetch origin
git merge --ff --commit --no-squash --no-overwrite-ignore --no-edit -m "<message>" <commit of origin/<main-branch>>
```

The merge names the commit that the checks below ran against, so a later fetch cannot change what is merged.

Changes the local base only: it does not pull the base branch, update task worktrees, or push.

Fails if any base worktree is dirty, on the wrong branch, or has a rebase, merge, cherry-pick, or revert in progress.
Fails if any local base lacks commits from `origin/<base-branch>`, unless `origin/<base-branch>` is the source being merged. A base that is behind is fixed with `workbranch pull`; a diverged base must be reconciled by hand.
Fails if the merge would conflict, or would overwrite an ignored file, in any repo, before any base is changed.

### `workbranch update`

Update every task worktree from its local base worktree.

For each task and repo:

```bash
cd <task>/<repo>
git rebase <_base/repo HEAD>
```

Fails if any target task worktree is dirty.
Fails if any matching base worktree is not checked out to the configured base branch.
Fails if any matching base worktree has a rebase in progress.

### `workbranch update <task>`

Same as `workbranch update`, but only for one task workspace.

### `workbranch refresh [<task>]`

Pull remote base branches into local base worktrees, then update task workspaces from those refreshed local bases.

Without `<task>`, `refresh` updates every task workspace. With `<task>`, it updates only that task workspace. Before pulling, `refresh` preflights the target task worktrees the same way `workbranch update` does. If any target task worktree is dirty, missing, on the wrong branch, or has a rebase in progress, no base branch is pulled.

For the pull phase:

```bash
cd _base/<repo>
git pull --ff-only origin <base-branch>
```

For the update phase:

```bash
cd <task>/<repo>
git rebase <_base/repo HEAD>
```

### `workbranch push`

Push base branches to origin.

For each repo:

```bash
cd _base/<repo>
git push origin <base-branch>
```

### `workbranch push <task>`

Push task branches to origin.

For each repo in the task:

```bash
cd <task>/<repo>
git push -u origin <task-branch>
```

### `workbranch land <task>`

Land task branches into base branches. This must not create merge commits.

For each repo:

```bash
cd _base/<repo>
git checkout <base-branch>
git pull --ff-only origin <base-branch>
git merge --ff-only <task-branch>
```

This is useful when the base repo branch is already a parent feature branch, such as `feature/cpq`. Run `workbranch push` afterward to push the updated base repo branch.

### `workbranch finalize <task>`

Finalize one task into local base branches by running the safe local closeout flow:

1. Pull selected base branches from origin.
2. Update the selected task workspace from refreshed local base worktrees.
3. Land the selected task branches into local base branches.

`finalize` does not push base branches and does not remove the task workspace. Run `workbranch push` and `workbranch remove <task>` explicitly after reviewing the local result.

Before pulling, `finalize` preflights both the base pull path and the task update path: selected base worktrees must exist, be on the configured branch, be clean, have no rebase in progress, be fetchable, and be fast-forwardable; selected task worktrees must exist, be on their task branches, be clean, and have no rebase in progress. If any preflight fails, no base branch is pulled. After update succeeds, `finalize` runs land preflight before any land operation so one blocked repo does not partially land another repo.

### `--repo <repo>`

Git and tool operations default to every configured repo. Add `--repo <repo>` to limit the operation to one repo.

Examples:

```bash
workbranch pull --repo frontend
workbranch update --repo frontend
workbranch update login --repo frontend
workbranch push --repo frontend
workbranch push login --repo frontend
workbranch land login --repo frontend
workbranch finalize login --repo frontend
```

### `workbranch remove <task>`

Remove linked worktrees and local task branches for a task.
Remote task branches are not deleted.

If the task worktree directory was removed manually, `workbranch remove <task>` still deletes the local task branch when workbranch can identify it from metadata, an existing task worktree, stale Git worktree registration, or the default branch rule.

After repo worktrees and known task state are removed, any remaining task-root entries are non-git leftovers. Normal remove lists them and asks once before deleting the entire task root; `--force` removes the task root without that prompt after safety preflights pass. Agent runtime folders such as `.omx/` and `.omc/` are treated like other non-git leftovers and are not silently deleted by the known-state cleanup step.

Fails if any task worktree is dirty.
Use `workbranch remove <task> --force` to discard dirty local task worktrees and local task branches.

### `workbranch prune`

Remove task workspaces that are already fully merged into the configured local base branches.

For each healthy task workspace, `prune` checks every configured repo:

- the base worktree exists and is checked out to its configured base branch;
- the task worktree exists, is checked out to its task branch, is clean, and has no rebase in progress;
- the task branch exists locally; and
- the task branch is an ancestor of the configured local base branch.

Only tasks that pass for every repo are removed. Unmerged, dirty, partial, stale, or branch-drifted tasks are skipped with a reason. `prune` removes local task worktrees and local task branches only; it does not push and does not delete remote task branches.

### `workbranch version`

Print the installed CLI version as `workbranch <version>`. `workbranch -v` and `workbranch --version` are aliases. The generated single-file executable embeds the version from `.release-please-manifest.json` at build time and falls back to `0.0.0-dev` when no manifest version is available.

## Safety

- Do not overwrite existing worktrees or branches.
- `workbranch config --rewrite` may rewrite an existing `.workbranch.config` to the current format without cloning repos.
- Fail before destructive operations if a target worktree is dirty.
- Use `--ff-only` for pull and merge operations.
- On command-local creation failure, roll back paths and branches created by that command.
- Leave conflict resolution to Git and the user. When preflight detects a rebase conflict, diverged pull path, or non-fast-forward land path, fail before mutating the target worktree and print the manual command sequence for that repo.

## Installer

`install.sh` copies `bin/workbranch` to a target directory. The default is `~/.local/bin`. Standalone installs default to the `main` raw GitHub URL, so the common pasteable install command is `curl -fsSL https://raw.githubusercontent.com/tkhwang/workbranch/main/install.sh | bash`. Pinned tag or SHA installs may pass `WORKBRANCH_RAW_BASE_URL` so the downloaded executable uses the same ref as the installer script.

If the target directory is not on `PATH`, the installer asks whether to add it to the user's shell profile.

- zsh: `~/.zshrc`
- bash: `~/.bash_profile`

If the user declines, print direct-run and manual PATH guidance.

## Acceptance checks

- `config` writes config without cloning base worktrees.
- `init` clones base worktrees from config, or writes config then clones when no config exists.
- `add` creates task worktrees with expected branch names.
- `status` shows base/task commits, diff, and dirty state.
- `pull` fast-forwards base worktrees.
- `update` updates all task worktrees.
- `update <task>` updates one task workspace.
- `push` pushes base branches.
- `push <task>` pushes task branches.
- `land <task>` lands task branches into local base branches without merge commits.
- `finalize <task>` pulls base branches, updates one task, and lands it locally without pushing or removing the task workspace.
- `--repo <repo>` limits supported Git commands to one repo.
- `remove <task>` removes linked worktrees and local task branches.
- `prune` removes clean task workspaces already merged into local base branches.
- `-v`, `--version`, and `version` print the manifest-backed installed CLI version.
- Dirty worktree checks prevent unsafe operations.
- Integration tests use temporary local bare remotes.

## Agent runtime observation

Runtime observation is independent of task briefs. `list --json` and its global wrapper use schema 2 with task identity, path, notifications and Git repositories; no plan/status/checklist/brief fields are emitted. `memo`, `done` and archive prompts are removed.

A standalone Rust collector, `workbranch-agent-runtime`, embeds SQLite and stores the latest bounded session content, plus the session's last three requests and turn-ending replies (clipped to 300 characters, scrubbed like the latest ones), at `~/.workbranch/runtime/state.sqlite3`. Hooks execute it directly, without a daemon or the Companion. `workbranch runtime --json` reads a schema 1 session snapshot without running Git. Every state change is also appended to a transition log in the same database (state, time and turn outcome only, never prompt or response text; database version 2, upgraded in place by the next hook and readable at version 1). Sessions and their log are kept for seven days; a live session's change in force at the cutoff moves up to the cutoff, so a long-held state still counts, and a session restarted in a recreated workspace drops its predecessor's log. Each snapshot session carries optional `transitions` (the last 24 hours, led by the change in force at the start, at most 500) and `totals` (seconds spent running, waiting and finished across the retained log, ending at the last event for a stale session); both are absent when the session has no logged change, so older readers and older collectors stay compatible. Sessions also carry optional `messages` (`kind` `prompt` or `response`, `text`, `at`; oldest first, at most three), kept in the session row so they age out with it. Session identity includes canonical workspace path, provider, session and optional agent. Only workspace descendants carrying `.workbranch.task` are collected. Input is capped at 1 MiB. Hook failures are silent and do not return permission decisions.

States are running/waiting/finished/idle; finished means a turn ended. Observation is separate (observed/uncertain/stale); 15 minutes without running/waiting events marks it stale, not idle. Latest prompt/activity/response limits are 500/240/2000 characters; arbitrary tool output and transcripts are not stored. Session content expires after seven days. A completion from one tool cannot clear another tool's wait; ambiguous permission correlation is uncertain.

`workbranch migrate agent-runtime --dry-run|--apply [--global]` inventories/removes legacy brief/archive files and generated progress instructions while preserving mixed user/tool instructions, Git worktrees, notifications and runtime data. Companion detects through dry-run and invokes this same CLI upon migration activation. Normal list/refresh does not delete data. Migration must be idempotent and report partial failures; symlinked targets are rejected.


## Companion bootstrap and connections

Onboarding and Settings share `setup_status` and fixed `setup_action` operations: install/update/repair CLI through Homebrew, or connect/disconnect one of Claude, Codex and Grok. The native port never depends on an installed CLI to install it. `capabilities --json` advertises list/runtime contracts and providers without querying Git. Setup rechecks capabilities and collector access after installing; a successful package-manager exit alone is not readiness.

Provider configuration and event receipt remain separate. A reconnection resets the verification baseline; earlier observations are historical only. Setup stdout/stderr are bounded, raw command logs appear only in details, duplicate actions are blocked, and process/pipe lifetime share a deadline. Native provider trust is not bypassed.

Grok camelCase hook input is normalized by its own adapter, and Claude-compatible delivery cannot be counted as Claude. Grok Stop can be a continuation gate, so its completion confidence is tentative until an idle notification; StopCancelled remains an interrupted turn. `~/.workbranch/runtime/hook-collector` is an automatically maintained executable locator registered by connect.
