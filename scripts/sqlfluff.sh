#!/usr/bin/env bash

set -Eeuo pipefail

if [[ -n "${SQLFLUFF_BIN:-}" ]]; then
	if [[ ! -x "$SQLFLUFF_BIN" ]]; then
		echo "ERROR: SQLFLUFF_BIN is not executable: $SQLFLUFF_BIN" >&2
		exit 127
	fi
elif command -v sqlfluff >/dev/null 2>&1; then
	SQLFLUFF_BIN="$(command -v sqlfluff)"
elif [[ -x "${HOME}/.venvs/sqlfluff/bin/sqlfluff" ]]; then
	SQLFLUFF_BIN="${HOME}/.venvs/sqlfluff/bin/sqlfluff"
else
	echo "ERROR: SQLFluff not found. Install it or set SQLFLUFF_BIN." >&2
	exit 127
fi

exec "$SQLFLUFF_BIN" "$@"
