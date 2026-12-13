# Local Git Hooks

This repository provides a lightweight local Git hook in `.githooks/`.

## Installation

After cloning the repository, run:

```bash
npm run hooks:install
```

This configures the local repository's `core.hooksPath` to `.githooks`.
The setting is local to the clone, so each clone must install the hook
independently.

## Pre-commit

The `pre-commit` hook runs `lint-staged` against staged files.

- Backend and frontend source files receive ESLint autofixes followed by Prettier formatting.
- Tests, shared code, developer tools, scripts, and site code receive root-configured ESLint autofixes followed by Prettier formatting.
- JSON, Markdown, CSS, HTML, and YAML files receive Prettier formatting only.
- Shell scripts and SQL files are not currently checked; language-specific tooling is deferred.
- Only staged files are processed; formatting changes are automatically restaged.
- A lint or formatting failure blocks the commit.

The hook does not run builds, unit tests, coverage, E2E tests, or
integration tests.

## Pre-push

There is no local `pre-push` hook. Pushing does not run the test suite
on the developer's machine.

## GitHub Actions and CI

GitHub Actions independently runs the full CI workflow on every push
and pull request, including:

1. Backend and frontend production builds
2. Database setup safety tests
3. Backend and frontend unit tests with coverage
4. End-to-end tests
5. Integration tests

GitHub Actions provisions its own PostgreSQL service for CI.

Keep the appropriate GitHub status checks required for merging.
Local hooks are an early safeguard, not a replacement for CI.
A failed CI run can block merging through required status checks,
but it cannot retroactively prevent the push that triggered it.

Hooks can be bypassed with Git's `--no-verify` option, and they are
not automatically installed in new clones. GitHub Actions remains
the independent verification layer.
