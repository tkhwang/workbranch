cmd_ide() {
  require_macos_tool_platform ide
  require_project
  parse_repo_option "$@"
  [ ${#ARGS[@]} -eq 1 ] || die "usage: workbranch ide <task> [--repo <repo>]"
  task=$(normalize_task_argument "${ARGS[0]}")
  validate_task_folder_name "$task"

  if [ -n "$FILTER_REPO" ]; then
    resolve_task_repo_path "$task" "$FILTER_REPO"
    path=$RESOLVED_PATH
    info_tool_opening "IDE" "$task/$FILTER_REPO"
    run_ide_command "$IDE_COMMAND" "$path" || die "failed to open ide: $task/$FILTER_REPO"
    return 0
  fi

  resolve_task_path "$task"
  i=0
  while [ $i -lt ${#REPO_NAMES[@]} ]; do
    name=$(repo_name_at "$i")
    resolve_task_repo_path "$task" "$name"
    path=$RESOLVED_PATH
    info_tool_opening "IDE" "$task/$name"
    run_ide_command "$IDE_COMMAND" "$path" || die "failed to open ide: $task/$name"
    i=$((i + 1))
  done
}

cmd_finder() {
  require_macos_tool_platform finder
  require_project
  parse_repo_option "$@"
  [ ${#ARGS[@]} -eq 1 ] || die "usage: workbranch finder <task> [--repo <repo>]"
  task=$(normalize_task_argument "${ARGS[0]}")
  validate_task_folder_name "$task"

  if [ -n "$FILTER_REPO" ]; then
    resolve_task_repo_path "$task" "$FILTER_REPO"
    path=$RESOLVED_PATH
    info_tool_opening "Finder" "$task/$FILTER_REPO"
    run_finder_command "$path" || die "failed to open Finder: $task/$FILTER_REPO"
    return 0
  fi

  resolve_task_path "$task"
  path=$RESOLVED_PATH
  info_tool_opening "Finder" "$task"
  run_finder_command "$path" || die "failed to open Finder: $task"
}
