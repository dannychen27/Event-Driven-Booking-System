## 7. Historical Audits

### 7.1 AI Search Implementation Audit

**Audit date:** November 8, 2026

**Scope:** Review the existing Gemini-powered natural-language event search implementation, its validation pipeline, provider error handling, and associated tests.

#### Implementation Reviewed

- `4. backend/src/search/natural-language-search.service.ts`
- `4. backend/src/events/search/gemini-event-search-interpreter.ts`
- `4. backend/src/events/search/gemini-event-ranker.ts`
- `4. backend/src/events/search/ParseNaturalLanguageSearchInterpreterHelpers.ts`
- `4. backend/src/search/natural-language-search.ts`
- `4. backend/src/ai/gemini/gemini-client-config.ts`
- `4. backend/src/events/events.controller.ts`
- `4. backend/src/events/events.module.ts`

#### Tests Reviewed

- `0. tests/backend/ai/geminiSearchInterpreter.test.ts`
- `0. tests/backend/ai/geminiSearchInterpreterErrors.test.ts`
- `0. tests/backend/ai/geminiEventRanker.test.ts`
- `0. tests/backend/search/naturalLanguageSearchFailures.test.ts`
- `0. tests/backend/search/validateNaturalLanguageSearchPlan.test.ts`
- `0. tests/backend/events/search/searchEventsController.test.ts`

#### Existing Implementation Findings

- [x] The search pipeline supplies Toronto-local date context using `America/Toronto`.
- [x] Gemini receives a structured JSON response schema.
- [x] Model output is parsed and validated before being used as a search plan.
- [x] Unsupported properties are rejected during validation.
- [x] Optional intent, length, and date-range fields are validated.
- [x] Gemini requests use a 20-second timeout and up to 2 retries.
- [x] Abort, HTTP 503, and HTTP 504 failures are normalized into controlled service-unavailable errors.
- [x] Candidate event data is treated as untrusted input in the ranking prompt.
- [x] Database access remains controlled by backend code rather than arbitrary model-generated SQL.

#### Outstanding Findings

- Relative-date accuracy had not been established through sufficient real-provider testing.
- Date boundaries, timezone behavior, and daylight-saving transitions required further verification.
- Missing API-key behavior did not yet provide an actionable client-facing response.
- Only selected provider failures were normalized; other errors could propagate unchanged.
- No rate limiting was identified for the natural-language search endpoint in the inspected implementation.
- Global structured logging did not by itself establish sufficient AI-specific observability.
- Dedicated prompt-injection tests had not been identified.
- Structured output validation existed, but further security regression coverage was warranted.

Follow-up work from this audit is tracked in Section 3:

- AI Search Correctness and Provider Error Handling
- AI Search Observability
- AI Search Security Improvements
- AI Search Rate Limiting

### Follow-up Verification (December 3, 2026)

- [x] Completed the 50-case Gemini search regression benchmark.
- [x] Completed an independent 35-query holdout evaluation; all 35 queries produced schema-valid output.
- [x] Verified all 14 objectively scored holdout cases passed structural, temporal, and date-resolution checks.
- [x] Refined relative-year interpretation and added focused prompt regression assertions.
- [x] Verified natural-language event search rate limiting at five requests per minute.

Further observability, prompt-injection testing, and expanded provider-error handling remain tracked as optional follow-up work in Section 3.

### 7.2 Local development data-loading verification (2026-11-29)

- [x] Applied migration 005 (`cancelled_at` column) to the local `booking_system_showcase` database.
- [x] Applied migration 006 (synthetic timestamps for historical cancelled bookings) to the local `booking_system_showcase` database.
- [x] Verified the local Events API successfully.
- [x] Verified the local Venues API successfully.
- [x] Verified the local booking-history API returns HTTP 200 and booking records.
- [x] Verified the Events page loads real event data and correctly displays existing booking statuses.
- [x] Verified the Venues page loads all four showcase venues.
- [x] Verified the My Bookings page loads booking history, statuses, and timestamps.
- [x] Resolved the local data-loading issue caused by the showcase database missing migrations 005 and 006.

Notes:

- These migrations were applied to the local showcase database only. Production Neon was not modified.
- Backfilled cancellation timestamps for historical records are synthetic estimates, not verified audit timestamps.
- No application source-code changes were required to resolve this issue.
- Migrations 005 and 006 were already committed in `e45db21` (`feature: Persist booking cancellation timestamps`).

### 7.3 Initial ESLint Baseline (December 12, 2026)

**Related commit:** `style: standardize Prettier and ESLint formatting rules`

**Scope:** Initial repository-wide ESLint run after restoring consistent double-quote and trailing-comma rules across the root, frontend, and backend configurations.

#### Baseline Results

| Metric                                            | Result |
| ------------------------------------------------- | -----: |
| Total ESLint errors                               | 12,409 |
| Total ESLint warnings                             |      0 |
| Potentially auto-fixable errors                   | 12,224 |
| Errors not identified as potentially auto-fixable |    185 |

#### Notable Findings

- The initial run reported 12,409 errors and zero warnings.
- 12,224 errors were identified by ESLint as potentially fixable using `--fix`.
- One reported finding was an unexpected trailing comma in `site/coverage.js` at line 21, column 36.
- These results establish the pre-cleanup lint baseline following restoration of the formatting rules.

**Notes:**

- These figures represent the initial lint run, not the final state of the repository.
- Potentially auto-fixable findings have not been independently verified as safe to fix.
- Subsequent lint cleanup and verification should be measured against this baseline.

### 7.4 Repository-Wide Linting and Formatting Audit (December 13, 2026)

**Branch:** `chore/autoformatting-linting`

**Scope:** Verify ESLint compliance across the backend and frontend packages, assess repository-wide Prettier formatting compliance, and compare formatting configuration against `feature/ai-orchestration` to identify missing tooling improvements.

#### Configuration Updates

- [x] Added `.editorconfig` to standardize UTF-8 encoding, LF line endings, final newlines, and tab-based indentation with a width of 2.
- [x] Added `.prettierignore` to exclude dependencies, generated build output, test artifacts, coverage results, benchmark results, and package-manager lockfiles.
- [x] Preserved the existing explicit `.prettierrc` settings, including `printWidth: 100`.
- [x] Preserved the existing ESLint–Prettier integration.
- [x] Confirmed package-level lint scripts and ESLint/Prettier dependencies were equivalent between the compared branches.

#### ESLint Verification

| Package   | Files Checked | Errors | Warnings |
| --------- | ------------: | -----: | -------: |
| Backend   |            69 |      0 |        0 |
| Frontend  |            91 |      0 |        0 |
| **Total** |       **160** |  **0** |    **0** |

- [x] Verified backend ESLint with the repository's backend TypeScript file pattern.
- [x] Verified frontend ESLint across the frontend package.
- [x] Confirmed both checks ran without `--fix`; no source files were modified.

Compared with the recorded `main` lint baseline:

- Backend errors decreased from 990 to 0.
- Frontend warnings decreased from 6 to 0.
- Total recorded errors and warnings decreased from 996 to 0.

#### Prettier Verification

- [x] Applied repository-wide Prettier formatting in controlled batches.
- [x] Standardized formatting across backend and frontend source files.
- [x] Standardized formatting across tests, documentation, API documentation, and shared code.
- [x] Standardized formatting across developer tooling, configuration, and the coverage dashboard.
- [x] Reviewed formatting changes separately from functional changes.
- [x] Removed the obsolete nested frontend testing package.

The initial formatting audit identified 334 files with formatting differences. Remediation was performed in controlled batches rather than through a single repository-wide write. The frontend audit initially identified 131 files, substantially more than the backend audit's 8 files.

#### Shell and SQL Linting

- [x] Ran ShellCheck across shell scripts; no findings were reported.
- [x] Verified shell formatting with shfmt; no formatting differences remained.
- [x] Ran SQLFluff against all 15 SQL files using the PostgreSQL dialect; no violations were reported.
- [x] Added ShellCheck and shfmt to staged-file automation.
- [x] Added SQLFluff formatting and linting to staged-file automation.
- [x] Added a reusable SQLFluff wrapper and repository configuration.

#### Pre-Commit Automation

- [x] Configured `.githooks/pre-commit` to invoke `lint-staged`.
- [x] Added staged shell-script formatting and linting.
- [x] Added staged SQL formatting and linting.
- [x] Smoke-tested the actual pre-commit hook with staged shell and SQL files.
- [x] Verified the hook completes successfully for both file types.
- [x] Documented tool prerequisites, installation instructions, and configuration in `GIT_HOOKS.md`.

#### Additional Repository Improvements

- [x] Added shared VS Code workspace settings and editor configuration.
- [x] Improved test type safety and resolved remaining ESLint issues.
- [x] Reduced unnecessary output from automated tests.
- [x] Separated integration and E2E database setup scripts.
- [x] Ran `npm run verify:json` successfully.
- [x] Verified `git diff --check` passes.
- [x] Merged the completed repository-wide cleanup through PR #56 on December 13, 2026.

#### Notes

- Section 7.3 preserves the initial ESLint baseline of 12,409 errors and zero warnings following the formatting-rule restoration.
- The earlier `main` baseline of 990 backend errors and 6 frontend warnings is a separate historical measurement.
- An intermediate ESLint verification reported zero errors and zero warnings across 69 backend files and 91 frontend files; this is not a fresh post-merge repository-wide measurement.
- The 334-file Prettier result represents the initial formatting audit, not the final repository state.
- Formatting remediation was completed through controlled batches, with separate commits covering the major repository areas.
- ShellCheck, shfmt, SQLFluff, and staged-file hook verification results above reflect the completed tooling checks.
- Fresh post-merge ESLint verification using each package's configured lint scope reported zero errors and zero warnings for both the backend and frontend.
- The original ESLint baseline in Section 7.3 remains preserved as a historical measurement.
