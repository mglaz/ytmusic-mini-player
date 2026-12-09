#!/usr/bin/env bash
# Stop hook: before Claude finishes a turn, run `npm run check` (eslint +
# web-ext lint + tests) and send Claude back to work if it fails (exit 2).
# - Skips when nothing changed since the last passing check, so replies that
#   don't touch files don't pay for a full check.
# - Never blocks twice in a row (stop_hook_active): if a failure can't be fixed,
#   Claude may stop and say so instead of looping. It was already shown once.
input=$(cat)
if printf '%s' "$input" | grep -Eq '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}" || exit 0

# Fingerprint of the current code: last commit + uncommitted changes + new files.
stamp_file="$(git rev-parse --git-dir)/claude-check-stamp"
stamp=$( {
  git rev-parse HEAD
  git diff HEAD
  git ls-files -o --exclude-standard -z | xargs -0 -r sha1sum
} 2>/dev/null | sha1sum | cut -d' ' -f1)
if [ -f "$stamp_file" ] && [ "$(cat "$stamp_file")" = "$stamp" ]; then
  exit 0
fi

# npm comes from nvm, which non-interactive shells don't load.
command -v npm >/dev/null 2>&1 || { export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"; }

if npm run --silent check 1>&2; then
  echo "$stamp" > "$stamp_file"
  exit 0
fi
exit 2
