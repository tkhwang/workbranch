# shellcheck shell=bash
# Sourced by tests/run.sh; uses helpers from tests/lib/helpers.sh.
# Product-level agent configs live in <project>/docs/agents/, outside every Git
# repo, and each task links them into <task>/docs/agents/.

write_product_agent_config() {
  mkdir -p "$1/docs/agents"
  printf '%s\n' "# tk-workflow config" > "$1/docs/agents/tk-workflow.md"
}

assert_agent_config_link() {
  link="$1/docs/agents/tk-workflow.md"
  [ -L "$link" ] || fail "expected symlink: $link"
  [ "$(readlink "$link")" = "../../../docs/agents/tk-workflow.md" ] || fail "unexpected link target: $(readlink "$link")"
  assert_contains "$(cat "$link")" "# tk-workflow config"
}

test_add_links_product_agent_configs() {
  new_fixture
  project="$FIXTURE_PROJECT"
  cd "$project" || return 1
  run_expect_success "$WORKBRANCH" init >/dev/null
  write_product_agent_config "$project"
  printf '%s\n' "not a config" > "$project/docs/agents/notes.txt"

  run_expect_success "$WORKBRANCH" add login >/dev/null

  assert_agent_config_link "$project/login"
  assert_not_exists "$project/login/docs/agents/notes.txt"
  guidance=$(cat "$project/login/AGENTS.md")
  assert_contains "$guidance" 'Agent skill configs for this product live in `docs/agents/`'
  assert_contains "$guidance" '`tk-workflow.md`'
  assert_clean "$project/login/frontend"
  assert_clean "$project/login/backend"
}

test_add_without_product_agent_configs_creates_no_docs() {
  new_fixture
  project="$FIXTURE_PROJECT"
  cd "$project" || return 1
  run_expect_success "$WORKBRANCH" init >/dev/null

  run_expect_success "$WORKBRANCH" add login >/dev/null

  assert_not_exists "$project/login/docs"
  assert_not_contains "$(cat "$project/login/AGENTS.md")" "Agent skill configs"
}

test_checkout_links_product_agent_configs() {
  new_fixture
  project="$FIXTURE_PROJECT"
  cd "$project" || return 1
  run_expect_success "$WORKBRANCH" init >/dev/null
  write_product_agent_config "$project"
  commit_to_remote_branch frontend feat/login remote-frontend
  commit_to_remote_branch backend feat/login remote-backend

  run_expect_success "$WORKBRANCH" checkout feat/login >/dev/null

  assert_agent_config_link "$project/feat-login"
}

test_remove_unlinks_product_agent_configs_and_keeps_source() {
  new_fixture
  project="$FIXTURE_PROJECT"
  cd "$project" || return 1
  run_expect_success "$WORKBRANCH" init >/dev/null
  write_product_agent_config "$project"
  run_expect_success "$WORKBRANCH" add login >/dev/null

  run_expect_success "$WORKBRANCH" remove login >/dev/null

  assert_not_exists "$project/login"
  assert_file "$project/docs/agents/tk-workflow.md"
}

test_remove_keeps_task_docs_but_drops_config_links() {
  new_fixture
  project="$FIXTURE_PROJECT"
  cd "$project" || return 1
  run_expect_success "$WORKBRANCH" init >/dev/null
  write_product_agent_config "$project"
  run_expect_success "$WORKBRANCH" add login >/dev/null
  mkdir -p "$project/login/docs/tasks/login"
  printf '%s\n' "# intent" > "$project/login/docs/tasks/login/intent.md"
  printf '%s\n' "user config" > "$project/login/docs/agents/local.md"

  out=$(run_expect_success "$WORKBRANCH" remove login)

  assert_contains "$out" "Task directory kept because it is not empty: login"
  assert_file "$project/login/docs/tasks/login/intent.md"
  assert_file "$project/login/docs/agents/local.md"
  assert_not_exists "$project/login/docs/agents/tk-workflow.md"
  assert_file "$project/docs/agents/tk-workflow.md"

  run_expect_success "$WORKBRANCH" remove login --force >/dev/null
  assert_not_exists "$project/login"
  assert_file "$project/docs/agents/tk-workflow.md"
}

test_add_skips_agent_configs_when_docs_is_a_repo() {
  new_fixture
  project="$FIXTURE_PROJECT"
  docs_remote=$(make_repo docs)
  printf 'REPO docs %s master\n' "$docs_remote" >> "$project/.workbranch.config"
  cd "$project" || return 1
  run_expect_success "$WORKBRANCH" init >/dev/null
  write_product_agent_config "$project"

  run_expect_success "$WORKBRANCH" add login >/dev/null

  assert_branch "$project/login/docs" "feature/login"
  assert_not_exists "$project/login/docs/agents"
  assert_not_contains "$(cat "$project/login/AGENTS.md")" "Agent skill configs"

  run_expect_success "$WORKBRANCH" remove login --force >/dev/null
  assert_not_exists "$project/login"
  assert_file "$project/docs/agents/tk-workflow.md"
}

test_remove_does_not_follow_symlinked_task_docs() {
  new_fixture
  project="$FIXTURE_PROJECT"
  cd "$project" || return 1
  run_expect_success "$WORKBRANCH" init >/dev/null
  write_product_agent_config "$project"
  run_expect_success "$WORKBRANCH" add one >/dev/null
  run_expect_success "$WORKBRANCH" add two >/dev/null
  rm -rf "$project/one/docs"
  ln -s ../two/docs "$project/one/docs"

  run_expect_success "$WORKBRANCH" remove one >/dev/null

  assert_agent_config_link "$project/two"
}
