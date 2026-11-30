#!/usr/bin/env bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

if ! git -C "$ROOT" rev-parse --show-toplevel >/dev/null 2>&1; then
  echo "ERROR: Could not locate the Git repository."
  exit 1
fi

chmod +x "$ROOT/.githooks/pre-commit"

git -C "$ROOT" config --local core.hooksPath .githooks

echo "Git hooks installed successfully."
echo "Hooks directory: .githooks/"
echo "Configured core.hooksPath: $(git -C "$ROOT" config --local core.hooksPath)"
echo
echo "Commits will run fast pre-commit lint checks."
echo "Pushes will be verified by GitHub Actions."
