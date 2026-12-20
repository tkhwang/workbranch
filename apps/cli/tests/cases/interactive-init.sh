# shellcheck shell=bash
# Sourced by tests/run.sh; uses helpers from tests/lib/helpers.sh.
test_interactive_init_writes_config_and_clones() {
  TMP_ROOT=$(mktemp -d 2>/dev/null || mktemp -d -t workbranch-test)
  mkdir -p "$TMP_ROOT/remotes" "$TMP_ROOT/seeds" "$TMP_ROOT/work"
  frontend_remote=$(make_repo frontend)
  backend_remote=$(make_repo backend)
  input=$(cat <<INPUT

.
fullstack
_base
frontend
$frontend_remote
master
Y
backend
$backend_remote

n
Y


n
2
INPUT
)
  out=$(cd "$TMP_ROOT/work" && printf '%s' "$input" | WORKBRANCH_TEST_PLATFORM=macos run_expect_success "$WORKBRANCH" init)
  assert_contains "$out" "[*] Create a new workbranch project"
  assert_not_contains "$out" "[*] Before workbranch"
  assert_not_contains "$out" "Problem: separate agents do not share context, session, or file search."
  assert_contains "$out" "[*] After workbranch"
  assert_contains "$out" "[*] Setup guide"
  case "$out" in
    *"[*] After workbranch"*"[*] Setup guide"*) ;;
    *) fail "expected after, then setup guide; got: $out" ;;
  esac
  assert_contains "$out" "Project name      directory name for this workbranch workspace"
  assert_contains "$out" "Main worktrees    directory for each repo main worktree"
  assert_not_contains "$out" "Branch prefix     task branch prefix"
  assert_not_contains "$out" "[*] Default task branch prefix [feature]:"
  assert_not_contains "$out" "Default base repo checkout branch"
  assert_not_contains "$out" "Base branch is checked out in _base/<repo>."
  assert_not_contains "$out" "Task branch examples: master + login -> feature/login, feature/cpq + task1 -> feature/cpq-task1"
  assert_contains "$out" "[*] Base repo branch [main]:"
  assert_contains "$out" "[*] Base repo branch [master]:"
  assert_contains "$out" "[*] Repo setup command for frontend:"
  assert_contains "$out" "1) [typescript] pnpm install"
  assert_contains "$out" "2) [typescript] bun install"
  assert_contains "$out" "3) [python] uv sync"
  assert_contains "$out" "4) no setup command"
  assert_contains "$out" "[*] Choose repo setup for frontend [4]:"
  assert_contains "$out" "[*] Choose repo setup for backend [4]:"
  assert_not_contains "$out" "Detected"
  case "$out" in
    *"Choose repo setup"*"[*] Summary"*) fail "expected repo setup prompts after cloning, not before the summary; got: $out" ;;
  esac
  assert_not_contains "$out" "[*] Task branch defaults:"
  assert_not_contains "$out" "[base repo] main        -> task1 -> [task repo] feature/task1"
  assert_not_contains "$out" "[base repo] feature/XXX -> task1 -> [task repo] feature/XXX-task1"
  assert_contains "$out" "[*] Task identity:"
  assert_contains "$out" "New tasks can be created with workbranch add."
  assert_contains "$out" "folder type-detail"
  assert_contains "$out" "Each repo suggests a task branch from its base branch"
  assert_not_contains "$out" "frontend: base=master task=feature/<task>"
  assert_not_contains "$out" "backend: base=master task=feature/<task>"
  assert_contains "$out" "[*] Main worktrees directory [_base]:"
  assert_contains "$out" "fullstack                     // workbranch project"
  assert_contains "$out" "├── .workbranch.config        // config"
  assert_contains "$out" "├── _base                     // main worktrees: _base"
  assert_contains "$out" "│   ├── frontend              // - base frontend repo"
  assert_contains "$out" "│   └── backend               // - base backend repo"
  assert_contains "$out" "└── login                     // task workspace"
  assert_contains "$out" "├── frontend              // - task frontend repo"
  assert_contains "$out" "├── backend               // - task backend repo"
  assert_contains "$out" "└── <work here>           // use AI Agents in here"
  assert_contains "$out" "Result: branch operations stay grouped by feature workspace."
  assert_contains "$out" "Multi-repo bonus: use one directory for shared AI session context."
  assert_contains "$out" "Press Enter to continue"
  assert_contains "$out" "[*] Project"
  assert_contains "$out" "[*] Repo #1"
  assert_contains "$out" "[*] Repo #2"
  assert_not_contains "$out" "Preferred language"
  assert_not_contains "$out" "Generated task guidance"
  case "$out" in
    *"[+] Initialized"*"[*] Choose repo setup for frontend"*"[*] Choose repo setup for backend"*"[*] Add your first task now? [Y/n]:"*"[*] IDE command:"*) ;;
    *) fail "expected init order: base clone, repo setup, add first task prompt, then tool config; got: $out" ;;
  esac
  assert_not_contains "$out" "[*] Task setup command"
  assert_not_contains "$out" "[*] Task setup:"
  assert_contains "$out" "[*] Summary"
  assert_contains "$out" "[*] Create project now? [Y/n]:"
  assert_contains "$out" "[+] Initialized"
  project="$TMP_ROOT/work/fullstack"
  assert_file "$project/.workbranch.config"
  assert_contains "$(cat "$project/.workbranch.config")" "BRANCH_PREFIX feature"
  assert_contains "$(cat "$project/.workbranch.config")" 'IDE open -na "Antigravity IDE" --args --new-window'
  assert_not_contains "$(cat "$project/.workbranch.config")" "PREFERRED_LANGUAGE"
  assert_contains "$(cat "$project/.workbranch.config")" "REPO frontend $frontend_remote master"
  assert_contains "$(cat "$project/.workbranch.config")" "REPO backend $backend_remote master"
  assert_not_contains "$(cat "$project/.workbranch.config")" "REPO_SETUP"
  assert_dir "$project/_base/frontend/.git"
  assert_dir "$project/_base/backend/.git"
}

test_interactive_init_can_add_first_task_after_cloning() {
  TMP_ROOT=$(mktemp -d 2>/dev/null || mktemp -d -t workbranch-test)
  mkdir -p "$TMP_ROOT/remotes" "$TMP_ROOT/seeds" "$TMP_ROOT/work"
  frontend_remote=$(make_repo frontend)
  backend_remote=$(make_repo backend)
  input=$(cat <<INPUT

.
fullstack
_base
frontend
$frontend_remote
master
Y
backend
$backend_remote

n
Y
4
4

feat
login


2
INPUT
)
  out=$(cd "$TMP_ROOT/work" && printf '%s' "$input" | WORKBRANCH_TEST_PLATFORM=macos run_expect_success "$WORKBRANCH" init)
  project="$TMP_ROOT/work/fullstack"

  assert_contains "$out" "[+] Initialized"
  assert_contains "$out" "[*] Add your first task now? [Y/n]:"
  assert_contains "$out" "Task folder: feat-login"
  assert_contains "$out" "Created: feat-login/frontend"
  assert_contains "$out" "Created: feat-login/backend"
  case "$out" in
    *"Created: feat-login/backend"*"[*] IDE command:"*) ;;
    *) fail "expected tool config after first task creation; got: $out" ;;
  esac
  assert_file "$project/.workbranch.config"
  assert_contains "$(cat "$project/.workbranch.config")" 'IDE open -na "Antigravity IDE" --args --new-window'
  assert_dir "$project/_base/frontend/.git"
  assert_dir "$project/_base/backend/.git"
  assert_branch "$project/feat-login/frontend" "feat/login"
  assert_branch "$project/feat-login/backend" "feat/login"
}

test_interactive_init_repo_setup_defaults_to_detected_lockfile() {
  TMP_ROOT=$(mktemp -d 2>/dev/null || mktemp -d -t workbranch-test)
  mkdir -p "$TMP_ROOT/remotes" "$TMP_ROOT/seeds" "$TMP_ROOT/work"
  web_remote=$(make_repo web)
  api_remote=$(make_repo api)
  full_remote=$(make_repo full)
  docs_remote=$(make_repo docs)
  commit_files_to_remote_master web pnpm-lock.yaml
  commit_files_to_remote_master api uv.lock
  commit_files_to_remote_master full pnpm-lock.yaml uv.lock
  input=$(cat <<INPUT

.
fullstack
_base
web
$web_remote
master
Y
api
$api_remote

Y
full
$full_remote

Y
docs
$docs_remote

n
Y




n
INPUT
)
  out=$(cd "$TMP_ROOT/work" && printf '%s' "$input" | WORKBRANCH_TEST_PLATFORM=macos run_expect_success "$WORKBRANCH" init)
  assert_contains "$out" "[*] Detected pnpm-lock.yaml in web"
  assert_contains "$out" "[*] Choose repo setup for web [1]:"
  assert_contains "$out" "[*] Detected uv.lock in api"
  assert_contains "$out" "[*] Choose repo setup for api [3]:"
  assert_contains "$out" "[*] Detected pnpm-lock.yaml and uv.lock in full"
  assert_contains "$out" "[*] Choose repo setup for full [pnpm install && uv sync]:"
  assert_contains "$out" "[*] Choose repo setup for docs [4]:"
  assert_not_contains "$out" " in docs"
  config=$(cat "$TMP_ROOT/work/fullstack/.workbranch.config")
  assert_contains "$config" "REPO_SETUP web pnpm install"
  assert_contains "$config" "REPO_SETUP api uv sync"
  assert_contains "$config" "REPO_SETUP full pnpm install && uv sync"
  assert_not_contains "$config" "REPO_SETUP docs"
}

test_interactive_init_repo_setup_detects_bun_lockfiles() {
  TMP_ROOT=$(mktemp -d 2>/dev/null || mktemp -d -t workbranch-test)
  mkdir -p "$TMP_ROOT/remotes" "$TMP_ROOT/seeds" "$TMP_ROOT/work"
  web_remote=$(make_repo web)
  old_remote=$(make_repo old)
  full_remote=$(make_repo full)
  both_remote=$(make_repo both)
  commit_files_to_remote_master web bun.lock
  commit_files_to_remote_master old bun.lockb
  commit_files_to_remote_master full bun.lock uv.lock
  commit_files_to_remote_master both pnpm-lock.yaml bun.lock
  input=$(cat <<INPUT

.
fullstack
_base
web
$web_remote
master
Y
old
$old_remote

Y
full
$full_remote

Y
both
$both_remote

n
Y




n
INPUT
)
  out=$(cd "$TMP_ROOT/work" && printf '%s' "$input" | WORKBRANCH_TEST_PLATFORM=macos run_expect_success "$WORKBRANCH" init)
  assert_contains "$out" "[*] Detected bun.lock in web"
  assert_contains "$out" "[*] Choose repo setup for web [2]:"
  assert_contains "$out" "[*] Detected bun.lockb in old"
  assert_contains "$out" "[*] Choose repo setup for full [bun install && uv sync]:"
  assert_contains "$out" "[*] Detected pnpm-lock.yaml and bun.lock in both"
  assert_contains "$out" "[*] Choose repo setup for both [1]:"
  config=$(cat "$TMP_ROOT/work/fullstack/.workbranch.config")
  assert_contains "$config" "REPO_SETUP web bun install"
  assert_contains "$config" "REPO_SETUP old bun install"
  assert_contains "$config" "REPO_SETUP full bun install && uv sync"
  assert_contains "$config" "REPO_SETUP both pnpm install"
}

test_interactive_init_repo_setup_choice_overrides_detected_default() {
  TMP_ROOT=$(mktemp -d 2>/dev/null || mktemp -d -t workbranch-test)
  mkdir -p "$TMP_ROOT/remotes" "$TMP_ROOT/seeds" "$TMP_ROOT/work"
  web_remote=$(make_repo web)
  api_remote=$(make_repo api)
  docs_remote=$(make_repo docs)
  commit_files_to_remote_master api uv.lock
  input=$(cat <<INPUT

.
fullstack
_base
web
$web_remote
master
Y
api
$api_remote

Y
docs
$docs_remote

n
Y
1
4
3
n
INPUT
)
  out=$(cd "$TMP_ROOT/work" && printf '%s' "$input" | WORKBRANCH_TEST_PLATFORM=macos run_expect_success "$WORKBRANCH" init)
  assert_contains "$out" "[*] Choose repo setup for api [3]:"
  config=$(cat "$TMP_ROOT/work/fullstack/.workbranch.config")
  assert_contains "$config" "REPO_SETUP web pnpm install"
  assert_not_contains "$config" "REPO_SETUP api"
  assert_contains "$config" "REPO_SETUP docs uv sync"
}

test_interactive_init_repo_setup_eof_keeps_cloned_project() {
  TMP_ROOT=$(mktemp -d 2>/dev/null || mktemp -d -t workbranch-test)
  mkdir -p "$TMP_ROOT/remotes" "$TMP_ROOT/seeds" "$TMP_ROOT/work"
  frontend_remote=$(make_repo frontend)
  backend_remote=$(make_repo backend)
  input=$(cat <<INPUT

.
fullstack
_base
frontend
$frontend_remote
master
Y
backend
$backend_remote

n
Y
1
INPUT
)
  out=$(cd "$TMP_ROOT/work" && printf '%s' "$input" | WORKBRANCH_TEST_PLATFORM=macos run_expect_success "$WORKBRANCH" init)
  project="$TMP_ROOT/work/fullstack"
  assert_contains "$out" "[+] Initialized"
  assert_contains "$out" "[*] Choose repo setup for backend [4]:"
  assert_not_contains "$out" "input aborted"
  case "$out" in
    *"[*] Choose repo setup for backend"*"[*] Add your first task now? [Y/n]:"*) ;;
    *) fail "expected the first-task prompt to follow setup EOF; got: $out" ;;
  esac
  assert_dir "$project/_base/frontend/.git"
  assert_dir "$project/_base/backend/.git"
  config=$(cat "$project/.workbranch.config")
  assert_contains "$config" "REPO_SETUP frontend pnpm install"
  assert_not_contains "$config" "REPO_SETUP backend"
}

test_interactive_init_persists_ide() {
  TMP_ROOT=$(mktemp -d 2>/dev/null || mktemp -d -t workbranch-test)
  mkdir -p "$TMP_ROOT/remotes" "$TMP_ROOT/seeds" "$TMP_ROOT/work"
  frontend_remote=$(make_repo frontend)
  input=$(cat <<INPUT

.
fullstack
_base
frontend
$frontend_remote
master
n
Y

n
2
INPUT
)
  out=$(cd "$TMP_ROOT/work" && printf '%s' "$input" | WORKBRANCH_TEST_PLATFORM=macos run_expect_success "$WORKBRANCH" init)
  project="$TMP_ROOT/work/fullstack"

  assert_contains "$out" "[*] IDE command:"
  assert_file "$project/.workbranch.config"
  config=$(cat "$project/.workbranch.config")
  assert_contains "$config" 'IDE open -na "Antigravity IDE" --args --new-window'
}

test_interactive_init_does_not_prompt_for_task_branch_prefix() {
  TMP_ROOT=$(mktemp -d 2>/dev/null || mktemp -d -t workbranch-test)
  mkdir -p "$TMP_ROOT/remotes" "$TMP_ROOT/seeds" "$TMP_ROOT/work"
  frontend_remote=$(make_repo frontend)
  input=$(cat <<INPUT

.
fullstack
_base
frontend
$frontend_remote
master
n
Y

n


INPUT
)
  out=$(cd "$TMP_ROOT/work" && printf '%s' "$input" | WORKBRANCH_TEST_PLATFORM=macos run_expect_success "$WORKBRANCH" init)
  assert_not_contains "$out" "Default task branch prefix"
  assert_contains "$out" "[*] Task identity:"
  assert_contains "$out" "folder type-detail"
  assert_contains "$out" "Each repo suggests a task branch from its base branch"
  assert_contains "$(cat "$TMP_ROOT/work/fullstack/.workbranch.config")" "BRANCH_PREFIX feature"
}

test_interactive_init_temp_project_reports_registry_skip_without_registered_success() {
  TMP_ROOT=$(mktemp -d 2>/dev/null || mktemp -d -t workbranch-test)
  mkdir -p "$TMP_ROOT/remotes" "$TMP_ROOT/seeds" "$TMP_ROOT/work"
  frontend_remote=$(make_repo frontend)
  xdg="$TMP_ROOT/xdg"
  input=$(cat <<INPUT

.
fullstack
_base
frontend
$frontend_remote
master
n
Y

n


INPUT
)
  out=$(cd "$TMP_ROOT/work" && printf '%s' "$input" | WORKBRANCH_TEST_PLATFORM=macos run_expect_success env -u WORKBRANCH_ALLOW_TEMP_REGISTRY XDG_CONFIG_HOME="$xdg" "$WORKBRANCH" init)
  assert_contains "$out" "[*] Skipping companion registry for temporary path:"
  assert_not_contains "$out" "Registered with companion:"
  assert_not_exists "$xdg/workbranch-companion/projects.md"
}

test_interactive_init_can_cancel_before_creating_project() {
  TMP_ROOT=$(mktemp -d 2>/dev/null || mktemp -d -t workbranch-test)
  mkdir -p "$TMP_ROOT/remotes" "$TMP_ROOT/seeds" "$TMP_ROOT/work"
  frontend_remote=$(make_repo frontend)
  input=$(cat <<INPUT

.
fullstack
_base


frontend
$frontend_remote
master
n
n
INPUT
)
  out=$(cd "$TMP_ROOT/work" && printf '%s' "$input" | WORKBRANCH_TEST_PLATFORM=macos run_expect_success "$WORKBRANCH" init)
  assert_contains "$out" "[*] Summary"
  assert_contains "$out" "[*] Create project now? [Y/n]:"
  assert_contains "$out" "[*] Cancelled."
  assert_not_contains "$out" "[*] Creating project..."
  assert_not_contains "$out" "[+] Cloned:"
  assert_not_exists "$TMP_ROOT/work/fullstack"
}

test_interactive_init_can_create_project_in_custom_target_directory() {
  TMP_ROOT=$(mktemp -d 2>/dev/null || mktemp -d -t workbranch-test)
  mkdir -p "$TMP_ROOT/remotes" "$TMP_ROOT/seeds" "$TMP_ROOT/work" "$TMP_ROOT/target"
  frontend_remote=$(make_repo frontend)
  input=$(cat <<INPUT

$TMP_ROOT/target
fullstack
_base
frontend
$frontend_remote
master
n
Y

n


INPUT
)
  out=$(cd "$TMP_ROOT/work" && printf '%s' "$input" | WORKBRANCH_TEST_PLATFORM=macos run_expect_success "$WORKBRANCH" init)
  assert_contains "$out" "[+] Initialized"
  assert_file "$TMP_ROOT/target/fullstack/.workbranch.config"
  assert_dir "$TMP_ROOT/target/fullstack/_base/frontend/.git"
  assert_not_exists "$TMP_ROOT/work/fullstack"
}

test_interactive_init_accepts_slash_repo_base_branch() {
  TMP_ROOT=$(mktemp -d 2>/dev/null || mktemp -d -t workbranch-test)
  mkdir -p "$TMP_ROOT/remotes" "$TMP_ROOT/seeds" "$TMP_ROOT/work"
  frontend_remote=$(make_repo frontend)
  git --git-dir="$frontend_remote" branch feature/cpq master
  input=$(cat <<INPUT

.
fullstack
_base
frontend
$frontend_remote
feature/cpq
n
Y

n


INPUT
)
  out=$(cd "$TMP_ROOT/work" && printf '%s' "$input" | WORKBRANCH_TEST_PLATFORM=macos run_expect_success "$WORKBRANCH" init)
  assert_contains "$out" "[+] Initialized"
  assert_contains "$(cat "$TMP_ROOT/work/fullstack/.workbranch.config")" "REPO frontend $frontend_remote feature/cpq"
  assert_branch "$TMP_ROOT/work/fullstack/_base/frontend" "feature/cpq"
}

test_interactive_init_rejects_slash_in_main_worktrees_directory() {
  TMP_ROOT=$(mktemp -d 2>/dev/null || mktemp -d -t workbranch-test)
  mkdir -p "$TMP_ROOT/work"
  input=$(cat <<INPUT

.
fullstack
feature/cpq
INPUT
)
  out=$(cd "$TMP_ROOT/work" && printf '%s' "$input" | WORKBRANCH_TEST_PLATFORM=macos run_expect_fail "$WORKBRANCH" init)
  assert_contains "$out" "invalid MAIN_WORKTREES_DIR 'feature/cpq'"
}

test_interactive_init_eof_aborts_required_prompt() {
  TMP_ROOT=$(mktemp -d 2>/dev/null || mktemp -d -t workbranch-test)
  mkdir -p "$TMP_ROOT/work"
  out_file="$TMP_ROOT/eof.out"
  status_file="$TMP_ROOT/eof.status"
  input=$(cat <<INPUT

.
fullstack
_base
INPUT
)

  (
    cd "$TMP_ROOT/work" || exit 1
    printf '%s' "$input" | "$WORKBRANCH" init >"$out_file" 2>&1
    printf '%s' "$?" >"$status_file"
  ) &
  pid=$!
  waited=0
  while kill -0 "$pid" 2>/dev/null && [ "$waited" -lt 30 ]; do
    sleep 0.1
    waited=$((waited + 1))
  done
  if kill -0 "$pid" 2>/dev/null; then
    kill "$pid" 2>/dev/null || true
    wait "$pid" 2>/dev/null || true
    fail "expected init to abort on EOF instead of hanging"
  fi
  wait "$pid" 2>/dev/null || true

  status=$(cat "$status_file")
  [ "$status" -ne 0 ] || fail "expected EOF during required prompt to exit non-zero"
  out=$(cat "$out_file")
  assert_contains "$out" "input aborted"
}


test_interactive_init_skips_tool_prompts_on_wsl() {
  TMP_ROOT=$(mktemp -d 2>/dev/null || mktemp -d -t workbranch-test)
  mkdir -p "$TMP_ROOT/remotes" "$TMP_ROOT/seeds" "$TMP_ROOT/work"
  frontend_remote=$(make_repo frontend)
  input=$(cat <<INPUT

.
fullstack
_base
frontend
$frontend_remote
master
n
Y

n
INPUT
)
  out=$(cd "$TMP_ROOT/work" && printf '%s' "$input" | WORKBRANCH_TEST_PLATFORM=wsl run_expect_success "$WORKBRANCH" init)
  assert_contains "$out" "[*] Tool app launchers are macOS-only; skipping the IDE prompt."
  assert_not_contains "$out" "[*] IDE command:"
  assert_not_contains "$out" "[*] Terminal command:"
  config=$(cat "$TMP_ROOT/work/fullstack/.workbranch.config")
  assert_not_contains "$config" "IDE "
}
