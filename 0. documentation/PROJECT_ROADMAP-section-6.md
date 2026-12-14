## 6. Technical Decisions and Constraints

This section records project-wide implementation decisions that should guide future work.

### 6.1 Environment Configuration

- NestJS `ConfigModule.forRoot()` loads the root `.env` file using the documented backend startup process.
- `.env` is excluded from source control.
- Secrets must never be committed.
- Do not add unnecessary environment configuration layers when the existing setup already works.
- Keep environment variable documentation accurate and synchronized with actual usage.

### 6.2 Database Access

- The application uses PostgreSQL through direct SQL and the `pg` library.
- Database access uses a connection pool.
- Queries use parameterized SQL.
- Transactions and row-level locks protect concurrency-sensitive booking operations.
- Prisma is not part of the implemented database architecture.
- Do not introduce an ORM without a concrete maintainability or functional requirement.

### 6.3 Scope Management

- Prioritize working, demonstrable functionality over adding technologies for résumé keywords.
- Do not describe planned functionality as implemented.
- Avoid introducing Kafka, Redis, Kubernetes, or other infrastructure unless the application has a genuine requirement for it.
- Preserve existing tests and implementation behavior when making focused changes.
- Prefer targeted improvements over broad rewrites.
- Keep documentation aligned with the actual codebase.
- Move work between roadmap sections when its status changes rather than duplicating the same task in multiple sections.

### 6.4 Calendar Controls, Compact Time Picker, and Legacy Implementation

- `DateCalendar` is extracted into `3. frontend/src/components/forms/DateCalendar.tsx`, separating calendar rendering and month-navigation helpers from the parent filter component.
- The app-wide `TimeFormatContext` owns the 12-hour / 24-hour display preference, keeping it synchronized across Events and My Bookings. `CalendarSearchControls` retains ownership of calendar selection state and date-range coordination.
- `CompactTimePicker` is the active time-picker component used by `CalendarSearchControls`; the parent passes the display preference to both active picker instances.
- Time values remain stored in canonical `HH:mm` format regardless of the selected display format.
- The active picker converts between 12-hour display values (hour plus AM/PM) and 24-hour values without changing the underlying selected time.
- Focused `CompactTimePicker` tests cover display formats, input boundaries, AM/PM conversion, clearing, disabled controls, and prop updates.
- `CalendarSearchControls` integration tests verify that switching display formats preserves selected values without emitting filter changes.
- `EventsPage` loading-state tests verify that the calendar skeleton contains the expected compact time-picker structure.
- The original `TimePicker` implementation is retained under `3. frontend/src/components/unused/TimePicker.tsx` for legacy reference only.
- The legacy implementation is not imported or rendered by the application. Do not use it for new features or routine changes.
- The legacy notes file (`TimePicker.legacy-notes.md`) documents illustrative historical behaviours; these are not recovered original tests or active regression coverage. Active functionality and regression coverage belong to `CompactTimePicker`.
- Keep future calendar and time-picker changes focused on the active components unless there is a deliberate decision to revisit or remove the legacy implementation.

### 6.5 Responsive Search and Calendar Layout

- Keep shared responsive sizing and layout behaviour for the regular and AI search forms in `3. frontend/src/styles/shared/search-bar-shared.css`.
- Keep AI-specific presentation and behaviour in the AI search stylesheets rather than duplicating shared layout rules.
- Keep the calendar disclosure and its inner panel aligned to the same available width.
- Prefer intrinsic sizing and natural flex wrapping for time-of-day controls over fixed, viewport-specific column counts.
- Keep Date/Time filter Clear controls associated with their respective section headings.
- Preserve selected filter values and the 12-hour / 24-hour display preference when the filter section is collapsed and reopened.
- Keep calendar selection state and date-range coordination in `CalendarSearchControls`; use `DateCalendar` for calendar rendering and `CompactTimePicker` for time entry.
- Preserve canonical `HH:mm` values independently of the selected display format.
- When changing responsive styles, preserve existing search, calendar, accessibility, and filtering behaviour and add focused regression coverage.

### 6.6 Event Pricing and Free-Event Filtering

- Event pricing is not currently represented in the database schema.
- The backend does not implement structured pricing or free-event filters.
- Natural-language queries requesting free or paid events cannot currently be filtered reliably.
- Do not interpret zero results for pricing-constrained queries as evidence of semantic retrieval failure.
- Defer pricing support until ticket pricing becomes an explicit product requirement.
- If implemented, introduce the necessary data model, query interpretation, structured filtering, and regression coverage together.

### 6.7 Repository Formatting, Linting, and Developer Tooling

- Use the root Prettier configuration as the shared formatting standard across the repository.
- Preserve the established formatting conventions, including double quotes, no trailing commas, and a print width of 100 where applicable.
- Use `.editorconfig` to standardize UTF-8 encoding, LF line endings, final newlines, and tab-based indentation with a width of 2.
- Keep shared VS Code workspace settings under version control so contributors use consistent editor defaults.
- Use ESLint for JavaScript and TypeScript static analysis; do not treat formatting alone as a substitute for linting.
- Use `lint-staged` with the repository's `.githooks/pre-commit` hook to run applicable formatting and linting against staged files, avoiding unnecessary repository-wide checks on every commit.
- Use Prettier for supported source, documentation, configuration, and style files.
- Use shfmt for shell-script formatting and ShellCheck for shell-script static analysis.
- Use SQLFluff with the PostgreSQL dialect for SQL formatting and linting.
- Keep SQLFluff configuration in `.sqlfluff`; use tab indentation with a width of 2.
- Use `scripts/sqlfluff.sh` as the shared SQLFluff executable resolver. Support `SQLFLUFF_BIN`, PATH lookup, and the documented user virtual-environment location.
- Document external tool prerequisites and installation instructions in `0. documentation/GIT_HOOKS.md`.
- Keep generated files, dependencies, build output, and other excluded artifacts out of routine formatting checks through the appropriate ignore configuration.
- Apply repository-wide formatting changes in controlled batches and review diffs rather than indiscriminately rewriting files.
- When adding new file types or tooling, update the staged-file workflow and its documentation together.
