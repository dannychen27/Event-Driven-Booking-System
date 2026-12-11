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

### 6.6 Semantic Retrieval and Document Embeddings

- Use Gemini embeddings to represent event and venue information for semantic retrieval.
- Keep embedding dimensions consistent with the PostgreSQL `VECTOR(768)` column.
- Store the embedding model identifier with every persisted embedding and filter retrieval by the configured model.
- Use content hashes to avoid regenerating embeddings when source content and model have not changed.
- Keep document embedding generation in the explicit backfill workflow; do not trigger a full backfill automatically during application startup.
- Treat event and venue records as authoritative. Semantic retrieval returns candidate IDs; hydrate results from the existing event tables.
- Treat semantic retrieval as an enhancement, not a replacement: provider failures or unavailable semantic candidates must not disable existing structured and keyword-search functionality.
- Apply structured date and time constraints during retrieval and preserve deterministic relevance ordering.
- Keep retrieval bounded to a maximum of 50 event candidates.
- Use exact cosine-distance retrieval initially. Introduce approximate-nearest-neighbor indexes only when measured data volume and query performance justify them.
- Keep the embedding migration separate from destructive database setup or reset workflows.
- Run migrations and backfills only against an explicitly selected and authorized database. Never reset, reseed, or modify `booking_system_showcase` as part of embedding activation.
- The document-embedding CLI must reject unsafe database targets before initializing the NestJS application context.
- Keep inspection (`--inspect`), read-only classification (`--dry-run`), and write execution (`--confirm`) as distinct CLI modes. Do not allow these modes to be combined.
- Implement dry-run inspection inside an explicit PostgreSQL `BEGIN READ ONLY` transaction and always roll it back. Do not call the embedding provider or write database records during dry-run execution.
- Use per-document savepoints during dry-run inspection so an individual lookup failure can be rolled back without aborting the entire read-only transaction. If savepoint recovery fails, allow the transaction to fail safely.
- Never execute the write-enabled backfill or apply the embedding migration without explicit authorization of the intended database target.

### 6.7 Event Pricing and Free-Event Filtering

- Event pricing is not currently represented in the database schema.
- The backend does not implement structured pricing or free-event filters.
- Natural-language queries requesting free or paid events cannot currently be filtered reliably.
- Do not interpret zero results for pricing-constrained queries as evidence of semantic retrieval failure.
- Defer pricing support until ticket pricing becomes an explicit product requirement.
- If implemented, introduce the necessary data model, query interpretation, structured filtering, and regression coverage together.
