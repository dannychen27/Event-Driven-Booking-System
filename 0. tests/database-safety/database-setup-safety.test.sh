#!/bin/bash

set -euo pipefail

PROJECT_ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)"
TEMP_DIR="$(mktemp -d)"
MOCK_BIN="$TEMP_DIR/bin"
COMMAND_LOG="$TEMP_DIR/commands.log"
STDOUT_LOG="$TEMP_DIR/stdout.log"
STDERR_LOG="$TEMP_DIR/stderr.log"

trap 'rm -rf "$TEMP_DIR"' EXIT

mkdir -p "$MOCK_BIN"
touch "$COMMAND_LOG"

export COMMAND_LOG
export PATH="$MOCK_BIN:$PATH"

# ============================================================
# MOCK DATABASE COMMANDS
# ============================================================

for command in dropdb createdb psql; do
  cat > "$MOCK_BIN/$command" <<'MOCK'
#!/bin/bash

printf '%s' "$(basename "$0")" >> "$COMMAND_LOG"

for arg in "$@"; do
  printf ' <%s>' "$arg" >> "$COMMAND_LOG"
done

printf '\n' >> "$COMMAND_LOG"

command_call="$(grep -c "^$(basename "$0") " "$COMMAND_LOG")"

if [[ "${MOCK_FAIL_COMMAND:-}" == "$(basename "$0")" ]] &&
   { [[ -z "${MOCK_FAIL_COMMAND_ON_CALL:-}" ]] ||
     [[ "$command_call" -eq "$MOCK_FAIL_COMMAND_ON_CALL" ]]; }; then
  echo "Simulated $(basename "$0") failure" >&2
  exit 1
fi
MOCK

  chmod +x "$MOCK_BIN/$command"
done

E2E_SCRIPT="$PROJECT_ROOT/0. tests/end-to-end/setup-e2e-db.sh"
INTEGRATION_SCRIPT="$PROJECT_ROOT/0. tests/end-to-end/setup-integration-db.sh"
DEV_SCRIPT="$PROJECT_ROOT/2. data model/setup.sh"

# ============================================================
# TEST STATE
# ============================================================

PASS_COUNT=0
FAIL_COUNT=0
COMMAND_STATUS=0

# ============================================================
# REPORTING HELPERS
# ============================================================

pass() {
  echo "PASS: $1"
  PASS_COUNT=$((PASS_COUNT + 1))
}

fail() {
  echo "FAIL: $1"
  FAIL_COUNT=$((FAIL_COUNT + 1))
}

print_summary() {
  echo
  echo "===== RESULTS ====="
  echo "Passed: $PASS_COUNT"
  echo "Failed: $FAIL_COUNT"
}

# ============================================================
# COMMAND EXECUTION HELPERS
# ============================================================

reset_logs() {
  : > "$COMMAND_LOG"
  : > "$STDOUT_LOG"
  : > "$STDERR_LOG"
}

run_command() {
  if "$@" >"$STDOUT_LOG" 2>"$STDERR_LOG"; then
    COMMAND_STATUS=0
  else
    COMMAND_STATUS=$?
  fi
}

run_command_with_failure() {
  local failing_command="$1"
  shift

  MOCK_FAIL_COMMAND="$failing_command" run_command "$@"
}

# ============================================================
# ASSERTION HELPERS
# ============================================================

assert_exit_code() {
  local description="$1"
  local expected="$2"
  local actual="$3"

  if [[ "$actual" -eq "$expected" ]]; then
    pass "$description"
  else
    fail "$description (expected exit $expected, got $actual)"
  fi
}

assert_output_contains() {
  local description="$1"
  local file="$2"
  local expected="$3"

  if grep -Fq -- "$expected" "$file"; then
    pass "$description"
  else
    fail "$description (expected output to contain: $expected)"
  fi
}

assert_output_not_contains() {
  local description="$1"
  local file="$2"
  local unexpected="$3"

  if grep -Fq -- "$unexpected" "$file"; then
    fail "$description (unexpected output: $unexpected)"
  else
    pass "$description"
  fi
}

assert_log_empty() {
  local description="$1"

  if [[ ! -s "$COMMAND_LOG" ]]; then
    pass "$description"
  else
    fail "$description (database commands were invoked)"
    cat "$COMMAND_LOG"
  fi
}

assert_log_equals() {
  local description="$1"
  local expected="$2"

  if diff -u <(printf '%s\n' "$expected") "$COMMAND_LOG"; then
    pass "$description"
  else
    fail "$description (command log did not match)"
  fi
}

assert_log_contains() {
  local description="$1"
  local expected="$2"

  if grep -Fq -- "$expected" "$COMMAND_LOG"; then
    pass "$description"
  else
    fail "$description (command log did not contain: $expected)"
  fi
}

assert_log_line_count() {
  local description="$1"
  local expected="$2"
  local actual

  actual="$(wc -l < "$COMMAND_LOG" | tr -d ' ')"

  if [[ "$actual" -eq "$expected" ]]; then
    pass "$description"
  else
    fail "$description (expected $expected commands, got $actual)"
  fi
}


assert_log_command_order() {
  local description="$1"
  shift

  local previous_line=0
  local command
  local current_line

  for command in "$@"; do
    current_line="$(
      awk \
        -v command="$command" \
        -v previous_line="$previous_line" \
        'NR > previous_line && $0 ~ ("^" command " ") {
          print NR
          exit
        }' \
        "$COMMAND_LOG"
    )"

    if [[ -z "$current_line" ]]; then
      fail "$description (missing or incorrectly ordered command: $command)"
      return
    fi

    previous_line="$current_line"
  done

  pass "$description"
}

# ============================================================
# HIGH-LEVEL DATABASE SAFETY ASSERTIONS
# ============================================================

assert_rejected() {
  local description="$1"
  local expected_message="$2"
  shift 2

  reset_logs
  run_command "$@"

  assert_exit_code "$description: exits unsuccessfully" 0 "$((COMMAND_STATUS == 0 ? 1 : 0))"
  assert_log_empty "$description: invokes no database commands"
  assert_output_contains "$description: reports rejection" "$STDERR_LOG" "$expected_message"
}

assert_allowed() {
  local description="$1"
  local expected_commands="$2"
  shift 2

  reset_logs
  run_command "$@"

  assert_exit_code "$description: exits successfully" 0 "$COMMAND_STATUS"
  assert_log_equals "$description: executes expected commands" "$expected_commands"
}

assert_command_failure_stops_setup() {
  local description="$1"
  local failing_command="$2"
  local expected_commands="$3"
  shift 3

  reset_logs
  run_command_with_failure "$failing_command" "$@"

  assert_exit_code "$description: exits unsuccessfully" 1 "$((COMMAND_STATUS == 0 ? 0 : 1))"
  assert_log_equals "$description: stops at failed command" "$expected_commands"
  assert_output_contains "$description: reports simulated failure" "$STDERR_LOG" \
    "Simulated $failing_command failure"
}

# ============================================================
# E2E DATABASE SAFETY TESTS
# ============================================================

echo "===== E2E DATABASE SAFETY ====="

# TEST CASE: E2E setup rejects missing DB_NAME
assert_rejected \
  "E2E setup rejects missing DB_NAME" \
  "DB_NAME must be explicitly set" \
  env -u DB_NAME bash "$E2E_SCRIPT"

# TEST CASE: E2E setup rejects development database
assert_rejected \
  "E2E setup rejects development database" \
  "Refusing to reset unexpected database" \
  env DB_NAME=booking_system bash "$E2E_SCRIPT"

E2E_EXPECTED="$(cat <<EXPECTED
psql <--quiet> <--output=/dev/null> <--host=localhost> <--port=5432> <--dbname=postgres> <--set=ON_ERROR_STOP=1> <--command=SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = 'booking_system_test' AND pid <> pg_backend_pid();>
dropdb <--if-exists> <--host=localhost> <--port=5432> <booking_system_test>
createdb <--host=localhost> <--port=5432> <booking_system_test>
psql <--quiet> <--host=localhost> <--port=5432> <--dbname=booking_system_test> <--set=ON_ERROR_STOP=1> <--file=$PROJECT_ROOT/2. data model/schema.sql>
psql <--quiet> <--host=localhost> <--port=5432> <--dbname=booking_system_test> <--set=ON_ERROR_STOP=1> <--file=$PROJECT_ROOT/2. data model/indices/indices.sql>
psql <--quiet> <--host=localhost> <--port=5432> <--dbname=booking_system_test> <--set=ON_ERROR_STOP=1> <--set=e2e_event_date=2027-12-12> <--file=$PROJECT_ROOT/0. tests/end-to-end/seed-e2e-db.sql>
EXPECTED
)"

# TEST CASE: E2E setup accepts designated test database
assert_allowed \
  "E2E setup accepts designated test database" \
  "$E2E_EXPECTED" \
  env DB_NAME=booking_system_test E2E_EVENT_DATE=2027-12-12 bash "$E2E_SCRIPT"

# TEST CASE: E2E setup stops when dropdb fails
assert_log_line_count \
  "E2E setup invokes exactly six database commands" \
  6

assert_log_command_order \
  "E2E setup follows reset, schema, indexes, and seed order" \
  psql dropdb createdb psql psql psql

assert_command_failure_stops_setup \
  "E2E setup stops when dropdb fails" \
  dropdb \
  "$(cat <<'EXPECTED'
psql <--quiet> <--output=/dev/null> <--host=localhost> <--port=5432> <--dbname=postgres> <--set=ON_ERROR_STOP=1> <--command=SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = 'booking_system_test' AND pid <> pg_backend_pid();>
dropdb <--if-exists> <--host=localhost> <--port=5432> <booking_system_test>
EXPECTED
)" \
  env DB_NAME=booking_system_test E2E_EVENT_DATE=2027-12-12 bash "$E2E_SCRIPT"

# ============================================================
# INTEGRATION DATABASE SAFETY TESTS
# ============================================================

echo
echo "===== INTEGRATION DATABASE SAFETY ====="

# TEST CASE: Integration setup rejects missing DB_NAME
assert_rejected \
  "Integration setup rejects missing DB_NAME" \
  "DB_NAME must be explicitly set" \
  env -u DB_NAME bash "$INTEGRATION_SCRIPT"

# TEST CASE: Integration setup rejects development database
assert_rejected \
  "Integration setup rejects development database" \
  "Refusing to reset unexpected database" \
  env DB_NAME=booking_system bash "$INTEGRATION_SCRIPT"

# TEST CASE: Integration setup rejects invalid event date
assert_rejected \
  "Integration setup rejects invalid event date" \
  "Invalid E2E_EVENT_DATE" \
  env DB_NAME=booking_system_test E2E_EVENT_DATE=invalid bash "$INTEGRATION_SCRIPT"

INTEGRATION_EXPECTED="$(cat <<EXPECTED
psql <--quiet> <--output=/dev/null> <--host=localhost> <--port=5432> <--dbname=postgres> <--set=ON_ERROR_STOP=1> <--command=SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = 'booking_system_test' AND pid <> pg_backend_pid();>
dropdb <--if-exists> <--host=localhost> <--port=5432> <booking_system_test>
createdb <--host=localhost> <--port=5432> <booking_system_test>
psql <--quiet> <--host=localhost> <--port=5432> <--dbname=booking_system_test> <--set=ON_ERROR_STOP=1> <--file=$PROJECT_ROOT/2. data model/schema.sql>
psql <--quiet> <--host=localhost> <--port=5432> <--dbname=booking_system_test> <--set=ON_ERROR_STOP=1> <--file=$PROJECT_ROOT/2. data model/indices/indices.sql>
psql <--quiet> <--host=localhost> <--port=5432> <--dbname=booking_system_test> <--set=ON_ERROR_STOP=1> <--set=e2e_event_date=2027-12-12> <--file=$PROJECT_ROOT/0. tests/end-to-end/seed-e2e-db.sql>
EXPECTED
)"

# TEST CASE: Integration setup accepts designated test database
assert_allowed \
  "Integration setup accepts designated test database" \
  "$INTEGRATION_EXPECTED" \
  env DB_NAME=booking_system_test E2E_EVENT_DATE=2027-12-12 bash "$INTEGRATION_SCRIPT"

assert_output_contains \
  "Integration setup prints readiness message" \
  "$STDOUT_LOG" \
  "Integration database ready."

assert_log_line_count \
  "Integration setup invokes exactly six database commands" \
  6

assert_log_command_order \
  "Integration setup follows reset, schema, indexes, and seed order" \
  psql dropdb createdb psql psql psql

# TEST CASE: Integration setup stops when dropdb fails
assert_command_failure_stops_setup \
  "Integration setup stops when dropdb fails" \
  dropdb \
  "$(cat <<'EXPECTED'
psql <--quiet> <--output=/dev/null> <--host=localhost> <--port=5432> <--dbname=postgres> <--set=ON_ERROR_STOP=1> <--command=SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = 'booking_system_test' AND pid <> pg_backend_pid();>
dropdb <--if-exists> <--host=localhost> <--port=5432> <booking_system_test>
EXPECTED
)" \
  env DB_NAME=booking_system_test E2E_EVENT_DATE=2027-12-12 bash "$INTEGRATION_SCRIPT"

# ============================================================
# DEVELOPMENT DATABASE SAFETY TESTS
# ============================================================

echo
echo "===== DEVELOPMENT DATABASE SAFETY ====="

# TEST CASE: Development setup rejects missing DB_NAME
assert_rejected \
  "Development setup rejects missing DB_NAME" \
  "Set DB_NAME=booking_system explicitly" \
  env -u DB_NAME bash "$DEV_SCRIPT"

# TEST CASE: Development setup rejects test database
assert_rejected \
  "Development setup rejects test database" \
  "Refusing to reset database" \
  env DB_NAME=booking_system_test bash "$DEV_SCRIPT"

DEV_EXPECTED="$(cat <<'EXPECTED'
dropdb <--if-exists> <booking_system>
createdb <booking_system>
psql <booking_system> <-f> <schema.sql>
psql <booking_system> <-f> <indices/indices.sql>
psql <booking_system> <-f> <seed data/seed.sql>
EXPECTED
)"

# TEST CASE: Development setup accepts designated development database
assert_allowed \
  "Development setup accepts designated development database" \
  "$DEV_EXPECTED" \
  env DB_NAME=booking_system bash "$DEV_SCRIPT"

assert_log_line_count \
  "Development setup invokes exactly five database commands" \
  5

assert_log_command_order \
  "Development setup follows reset, schema, indexes, and seed order" \
  dropdb createdb psql psql psql

# TEST CASE: Development setup stops when dropdb fails
assert_command_failure_stops_setup \
  "Development setup stops when dropdb fails" \
  dropdb \
  "dropdb <--if-exists> <booking_system>" \
  env DB_NAME=booking_system bash "$DEV_SCRIPT"


# ============================================================
# SHOWCASE DATABASE SAFETY TESTS
# ============================================================

echo
echo "===== SHOWCASE DATABASE SAFETY ====="

SHOWCASE_SCRIPT="$PROJECT_ROOT/2. data model/setup-showcase.sh"

# TEST CASE: Showcase setup rejects missing DB_NAME
assert_rejected \
  "Showcase setup rejects missing DB_NAME" \
  "Set DB_NAME=booking_system_showcase explicitly" \
  env -u DB_NAME bash "$SHOWCASE_SCRIPT"

# TEST CASE: Showcase setup rejects development database
assert_rejected \
  "Showcase setup rejects development database" \
  "Refusing to create unexpected database" \
  env DB_NAME=booking_system bash "$SHOWCASE_SCRIPT"

# TEST CASE: Showcase setup rejects test database
assert_rejected \
  "Showcase setup rejects test database" \
  "Refusing to create unexpected database" \
  env DB_NAME=booking_system_test bash "$SHOWCASE_SCRIPT"

SHOWCASE_EXPECTED="$(printf '%s\n' \
  "createdb <booking_system_showcase>" \
  "psql <-X> <-v> <ON_ERROR_STOP=1> <booking_system_showcase> <-f> <schema.sql>" \
  "psql <-X> <-v> <ON_ERROR_STOP=1> <booking_system_showcase> <-f> <indices/indices.sql>" \
  "psql <-X> <-v> <ON_ERROR_STOP=1> <booking_system_showcase> <-f> <seed data/showcase.sql>" \
  "psql <-X> <-v> <ON_ERROR_STOP=1> <booking_system_showcase> <-f> <seed data/showcase-bookings.sql>")"

# TEST CASE: Showcase setup accepts only the designated showcase database
assert_allowed \
  "Showcase setup accepts designated showcase database" \
  "$SHOWCASE_EXPECTED" \
  env DB_NAME=booking_system_showcase bash "$SHOWCASE_SCRIPT"

assert_log_line_count \
  "Showcase setup invokes exactly five database commands" \
  5

assert_log_command_order \
  "Showcase setup loads schema, indexes, events, then showcase bookings" \
  createdb psql psql psql psql

# TEST CASE: Showcase setup never invokes dropdb
assert_output_not_contains \
  "Showcase setup does not invoke destructive dropdb" \
  "$COMMAND_LOG" \
  "dropdb"

# TEST CASE: Showcase setup stops when createdb fails
assert_command_failure_stops_setup \
  "Showcase setup stops when createdb fails" \
  createdb \
  "createdb <booking_system_showcase>" \
  env DB_NAME=booking_system_showcase bash "$SHOWCASE_SCRIPT"

# TEST CASE: Showcase setup stops when schema loading fails
assert_command_failure_stops_setup \
  "Showcase setup stops when schema loading fails" \
  psql \
  "$(printf '%s\n' \
    "createdb <booking_system_showcase>" \
    "psql <-X> <-v> <ON_ERROR_STOP=1> <booking_system_showcase> <-f> <schema.sql>")" \
  env DB_NAME=booking_system_showcase bash "$SHOWCASE_SCRIPT"

# TEST CASE: Showcase setup stops when showcase booking seed loading fails
MOCK_FAIL_COMMAND_ON_CALL=4 assert_command_failure_stops_setup \
  "Showcase setup stops when showcase booking seed loading fails" \
  psql \
  "$(printf '%s\n' \
    "createdb <booking_system_showcase>" \
    "psql <-X> <-v> <ON_ERROR_STOP=1> <booking_system_showcase> <-f> <schema.sql>" \
    "psql <-X> <-v> <ON_ERROR_STOP=1> <booking_system_showcase> <-f> <indices/indices.sql>" \
    "psql <-X> <-v> <ON_ERROR_STOP=1> <booking_system_showcase> <-f> <seed data/showcase.sql>" \
    "psql <-X> <-v> <ON_ERROR_STOP=1> <booking_system_showcase> <-f> <seed data/showcase-bookings.sql>")" \
  env DB_NAME=booking_system_showcase bash "$SHOWCASE_SCRIPT"

# ============================================================
# PRODUCTION DATABASE INITIALIZATION SAFETY
# ============================================================

echo
echo "===== PRODUCTION DATABASE INITIALIZATION SAFETY ====="

assert_production_lifecycle_safe() {
  local output_file="$TEMP_DIR/production-lifecycle.log"

  if python3 - "$PROJECT_ROOT" >"$output_file" 2>&1 <<'PYTHON'
import json
import pathlib
import re
import sys

root = pathlib.Path(sys.argv[1])

FORBIDDEN_SETUP_SCRIPTS = (
    "setup-e2e-db.sh",
    "setup-integration-db.sh",
    "setup-showcase.sh",
    "2. data model/setup.sh",
)

DESTRUCTIVE_DATABASE_PATTERNS = (
    re.compile(r"(?<![\w.-])dropdb(?![\w.-])", re.IGNORECASE),
    re.compile(r"\bDROP\s+DATABASE\b", re.IGNORECASE),
    re.compile(r"\bpg_terminate_backend\s*\(", re.IGNORECASE),
)

LIFECYCLE_TARGETS = {
    "root": ("build", "build:backend", "build:frontend", "start", "start:prod"),
    "backend": ("build", "start", "start:prod"),
}

def find_violations(packages):
    violations = []

    for package_name, package_data in packages.items():
        scripts = package_data.get("scripts", {})
        targets = LIFECYCLE_TARGETS[package_name]

        lifecycle_names = set()

        for target in targets:
            lifecycle_names.update((
                target,
                f"pre{target}",
                f"post{target}",
            ))

        for script_name in sorted(lifecycle_names):
            command = scripts.get(script_name, "")

            for forbidden in FORBIDDEN_SETUP_SCRIPTS:
                if forbidden in command:
                    violations.append(
                        f"{package_name} script '{script_name}' "
                        f"references database setup script '{forbidden}'"
                    )

            for pattern in DESTRUCTIVE_DATABASE_PATTERNS:
                if pattern.search(command):
                    violations.append(
                        f"{package_name} script '{script_name}' "
                        f"contains destructive database operation "
                        f"matching '{pattern.pattern}'"
                    )

    return violations

# Prove the detector rejects unsafe build and startup lifecycle hooks.
unsafe_fixture = {
    "root": {
        "scripts": {
            "prebuild": "bash scripts/setup-e2e-db.sh",
        },
    },
    "backend": {
        "scripts": {
            "poststart:prod": "bash scripts/setup-showcase.sh",
        },
    },
}

fixture_violations = find_violations(unsafe_fixture)

required_hooks = (
    "root script 'prebuild'",
    "backend script 'poststart:prod'",
)

for required_hook in required_hooks:
    if not any(required_hook in violation for violation in fixture_violations):
        print(f"FAIL: Detector did not reject {required_hook}.")
        sys.exit(1)

# Prove the detector rejects each supported destructive database operation.
destructive_command_fixtures = {
    "dropdb": "dropdb production",
    "DROP DATABASE": "psql -c 'DROP DATABASE production'",
    "pg_terminate_backend": "psql -c 'SELECT pg_terminate_backend(pid) FROM pg_stat_activity'",
}

for operation, command in destructive_command_fixtures.items():
    command_fixture = {
        "root": {"scripts": {"prebuild": command}},
        "backend": {"scripts": {}},
    }

    if not find_violations(command_fixture):
        print(f"FAIL: Detector did not reject {operation}.")
        sys.exit(1)

# Inspect the actual repository package lifecycle scripts.
package_paths = {
    "root": root / "package.json",
    "backend": root / "4. backend" / "package.json",
}

packages = {}

for package_name, package_path in package_paths.items():
    with package_path.open() as file:
        packages[package_name] = json.load(file)

violations = find_violations(packages)

if violations:
    for violation in violations:
        print(f"FAIL: {violation}")
    sys.exit(1)

print("PASS: Unsafe prebuild and poststart:prod hooks were rejected.")
print("PASS: dropdb, DROP DATABASE, and pg_terminate_backend fixtures were rejected.")
print("PASS: Production build/start lifecycle scripts contain no")
print("      known destructive database initialization operations.")
PYTHON

  then
    pass "Production lifecycle scripts cannot invoke destructive database setup"
  else
    fail "Production lifecycle scripts cannot invoke destructive database setup"
    cat "$output_file"
  fi
}

assert_production_lifecycle_safe


# ============================================================
# FINAL SUMMARY
# ============================================================

print_summary

if (( FAIL_COUNT > 0 )); then
  exit 1
fi

echo "All database safety tests passed."
