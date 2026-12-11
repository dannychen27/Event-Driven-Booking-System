## 5. Completed Milestones

This section records completed work for historical reference. New work should be tracked under the active milestones or planned improvements rather than duplicated here.

### 5.1 Documentation and Roadmap Maintenance

**Status:** Completed

- [x] Update the roadmap to reflect the current project phase.
- [x] Audit AI search implementation and document remaining concerns.
- [x] Categorize remaining AI search work.
- [x] Review README links and checklist accuracy.
- [x] Remove unnecessary whitespace and formatting inconsistencies.

### 5.2 Showcase and Development Database Separation

**Status:** Completed

**Commit:** `5d34a7b`

- [x] Separate portfolio showcase data from general development fixtures.
- [x] Add a create-only showcase database initialization script.
- [x] Preserve useful development fixtures.
- [x] Add representative confirmed demo bookings.
- [x] Verify showcase seeding is idempotent.
- [x] Verify expected showcase database contents.
- [x] Verify Events page displays showcase events and booking states.
- [x] Verify Booking History displays seeded demo bookings.

### 5.3 Confirmed Attendee Counts on Event Cards

**Status:** Implemented, tested, committed, and pushed

#### Backend

- [x] Derive attendee counts from confirmed bookings.
- [x] Exclude active booking holds from confirmed attendee counts.
- [x] Preserve events with zero bookings using `LEFT JOIN` and `COALESCE`.
- [x] Return attendee counts from event listing endpoints.
- [x] Return attendee counts from keyword search.
- [x] Return attendee counts from AI-powered search.
- [x] Update relevant backend response types.
- [x] Add backend query and regression tests.

#### Frontend

- [x] Add `attendee_count` to relevant frontend types.
- [x] Display attendee counts on event cards.
- [x] Handle singular and plural attendee labels.
- [x] Rename the label to make its meaning clear.
- [x] Provide an appropriate fallback when the count is unavailable.
- [x] Add frontend regression coverage.

#### Verification

- [x] Verify behavior with a local database override.
- [x] Verify query behavior through automated tests.
- [x] Run backend and frontend builds.
- [x] Run the relevant test suites.
- [x] Verify showcase database behavior in the browser.
- [x] Verify attendee counts through keyword search.
- [x] Verify attendee counts through AI search.
- [x] Complete final diff checks.

**Recorded test results:** 463 backend tests and 226 frontend tests passed.

### 5.4 Phase 5 Reliability Audit

**Status:** Completed

- [x] Review database safety protections.
- [x] Verify test database name validation.
- [x] Verify protected test database reset behavior.
- [x] Review database initialization and seeding safeguards.
- [x] Verify PostgreSQL integration test behavior.
- [x] Review booking hold expiration and confirmation behavior.
- [x] Review concurrency-sensitive database operations.
- [x] Document remaining reliability work.

### 5.5 Structured Backend Logging and Observability

**Status:** Completed

**PR:** #19

- [x] Implement structured backend logging.
- [x] Add request-scoped context using `AsyncLocalStorage`.
- [x] Add request ID propagation through `X-Request-ID`.
- [x] Add centralized exception handling.
- [x] Preserve request correlation across backend operations.
- [x] Verify logging and exception behavior through automated tests.

### 5.6 Calendar and AI Search Integration

**Status:** Completed

**PR:** #21

- [x] Integrate calendar filters with event search.
- [x] Add natural-language search using Gemini.
- [x] Add relative-date validation.
- [x] Support clarification when natural-language filters conflict.
- [x] Implement Sunday-to-Saturday interpretation of "next week".
- [x] Add time-of-day multi-select filtering.
- [x] Add a bounded custom time picker.
- [x] Add a 12-hour/24-hour display toggle.
- [x] Keep internal time values in `HH:mm` format.
- [x] Share time-of-day interval definitions between frontend and backend.
- [x] Preserve explicit distinction between undefined time filters and empty arrays.
- [x] Support calendar-only searches without calling Gemini.
- [x] Preserve the intended behavior of the `includeFutureEvents` option.
- [x] Add regression coverage for date and time filtering.
- [x] Verify dark-mode presentation.

**Recorded validation:**

- Backend: 458/458 tests passed.
- Frontend: 159/159 tests passed.
- Production builds passed.
- Diff checks passed.

### 5.7 Immediate Booking Status on Event Cards

**Status:** Completed

- [x] Update event-card booking status after booking actions.
- [x] Reflect relevant booking changes without requiring a full page reload.
- [x] Preserve correct behavior when booking requests fail.
- [x] Verify booking status updates through the API.
- [x] Verify the UI remains consistent with backend booking state.
- [x] Add regression coverage for booking status presentation and updates.
- [x] Verify network request behavior and relevant error cases.

### 5.8 Prisma Scaffolding Cleanup

**Status:** Completed

- [x] Remove unused Prisma scaffolding.
- [x] Preserve the existing PostgreSQL access approach.
- [x] Verify the backend builds and tests after cleanup.
- [x] Ensure documentation reflects the actual database implementation.

### 5.9 Reusable Loading States

**Status:** Completed

- [x] Implement reusable loading-state components.
- [x] Support consistent loading presentation across relevant pages.
- [x] Verify loading states work with existing page layouts.
- [x] Add regression tests where appropriate.

### 5.10 Skeleton Loading UI

**Status:** Completed

- [x] Add skeleton loading presentation for relevant content.
- [x] Ensure skeletons match the structure of their corresponding cards.
- [x] Verify theme compatibility.
- [x] Verify responsive behavior.

### 5.11 Booking Button Styling

**Status:** Completed

- [x] Improve booking button presentation.
- [x] Improve cancellation button presentation.
- [x] Keep button styling consistent with the rest of the interface.
- [x] Preserve existing booking and cancellation behavior.
- [x] Verify relevant tests remain passing.

### 5.12 Booking-History Failure Handling and Error-State Polish

**Status:** Completed

- [x] Handle booking-history API failures.
- [x] Display an appropriate error state when booking history cannot be loaded.
- [x] Provide a retry action.
- [x] Verify retry behavior after the API becomes available again.
- [x] Preserve appropriate loading and disabled-button behavior.
- [x] Verify the Events page can recover after a booking-history request fails.
- [x] Add regression coverage for failure and recovery behavior.
- [x] Review the presentation of error messages and recovery controls.

**Manual verification procedure:**

1. Open the application and navigate to the Events page.
2. Use Chrome DevTools to block the booking-history endpoint, such as `http://localhost:3000/users/1/bookings`.
3. Reload the page.
4. Verify the booking-history request transitions into an error state.
5. Verify the error message and retry control are displayed.
6. Restore the blocked request.
7. Retry the request.
8. Verify booking history recovers without requiring a full page reload.

### 5.13 Compact Loading Indicators

**Status:** Completed

- [x] Add compact loading indicators where full-page loading states are unnecessary.
- [x] Keep loading feedback visually consistent with the application.
- [x] Verify indicators do not disrupt surrounding layouts.
- [x] Verify theme compatibility.

### 5.14 Responsive Events Page Grid

**Status:** Implemented and tested; remaining wide-desktop visual verification outstanding.

- [x] Replace the single-column Events page event-card layout with a responsive CSS grid.
- [x] Automatically fit columns based on available container width.
- [x] Maintain a 340px minimum card width and 1.25rem grid gap.
- [x] Expand the Events page container to support up to five columns on wide screens.
- [x] Align event loading skeletons with the responsive grid.
- [x] Add regression tests for the populated Events grid and loading skeleton structure.
- [x] Pass the EventsPage regression suite (11/11 tests).
- [x] Pass `git diff --check`.
- [x] Manually verify natural text wrapping, no clipped content, and no unintended horizontal overflow at tested viewport widths.
- [ ] Visually verify the four- and five-column layouts at wider desktop viewports.

### 5.15 Responsive Search, Calendar Controls, and Layout Improvements

**Status:** Implemented, tested, and ready to commit.

- [x] Consolidate shared responsive sizing and layout rules for regular and AI search forms.
- [x] Remove duplicated and conflicting responsive declarations while retaining AI-specific styling and behaviour.
- [x] Align the calendar disclosure, inner panel, and divider across viewport sizes.
- [x] Improve responsive Date/Time filter layout and allow time-of-day pills to wrap naturally.
- [x] Keep date and time Clear controls anchored to their respective section headings.
- [x] Add a collapsible date/time filter section.
- [x] Preserve selected calendar filters and the time-display preference when the filter section is collapsed and reopened.
- [x] Extract calendar rendering and month-navigation helpers into `DateCalendar`.
- [x] Extract the active time-entry implementation into `CompactTimePicker`.
- [x] Support 12-hour and 24-hour time display while preserving canonical `HH:mm` values.
- [x] Retain the original `TimePicker` implementation separately for legacy reference.
- [x] Add focused `CompactTimePicker` tests and expand calendar integration coverage.
- [x] Update the Events page calendar loading skeleton to match the active compact time-picker layout.
- [x] Add regression coverage for the calendar loading skeleton structure.
- [x] Update README and roadmap documentation to reflect completed responsive UI work.

**Validation:**

- [x] Backend unit tests: 463/463 passed.
- [x] Frontend tests: 249/249 passed.
- [x] End-to-end tests: 17/17 passed.
- [x] Integration tests: 62/62 passed.
- [x] Database-safety tests: 49/49 passed.
- [x] Backend and frontend production builds passed.
- [x] `git diff --check` passed.

**Scope:** Frontend presentation, responsive CSS, calendar controls, component organization, loading skeletons, tests, and documentation. No backend API, database schema, search semantics, or booking lifecycle changes.

### 5.16 Responsive Events Page Layout and Card Improvements

**Status:** Implemented and manually verified; ready to commit.

#### Events Page Layout

- [x] Introduce a two-column desktop layout with a dedicated search/filter sidebar and event results area.
- [x] Keep the desktop sidebar sticky and independently scrollable.
- [x] Stack the sidebar above event results on tablet and mobile.
- [x] Keep search forms and calendar controls within the available sidebar width.
- [x] Preserve existing keyword search, AI search, calendar filtering, and booking behavior.
- [x] Verify the layout at 375px, 430px, 520px, 600px, 768px, 900px, 1000px, 1001px, 1024px, 1152px, and 1280px.
- [x] Verify the layout transition across the 1000px/1001px breakpoint.

#### Event Card Presentation

- [x] Prevent event cards from stretching unnecessarily in wider grid layouts.
- [x] Move the already-booked badge from the card header onto the event image.
- [x] Keep the badge positioned within the image without obscuring or competing with the event title.
- [x] Update the EventCard loading skeleton to match the revised image and badge structure.
- [x] Add regression coverage for booked badge placement.

#### Validation

- [x] EventCard regression tests passed (14/14).
- [x] Frontend production build passed.
- [x] Manually verify card sizing, image proportions, badge placement, search controls, and calendar controls across the tested viewport widths.
- [x] Run final `git diff --check` before committing.
- [ ] Review the complete diff and confirm no unrelated changes are included.

#### Remaining Calendar Filter Status Correction

- [ ] Ensure the calendar disclosure displays exactly one status: "Filters active" when date or time filters are selected, and "No filters applied" otherwise.

The calendar status correction remains outstanding until the duplicate conditional rendering in `CalendarSearchControls.tsx` is removed and verified.

**Scope:** Events page layout, responsive CSS, event-card presentation, loading skeleton presentation, and focused regression coverage. No backend API, database schema, search semantics, or booking lifecycle changes.

### 5.17 Independent Keyword and AI Search Disclosures

**Status:** Implemented and manually verified; ready to commit.

#### Implementation

- [x] Wrap keyword search in its own independently collapsible disclosure.
- [x] Wrap AI-powered natural-language search in its own independently collapsible disclosure.
- [x] Keep both disclosures expanded by default and collapsible at every viewport size.
- [x] Keep the calendar date/time disclosure independent.
- [x] Preserve keyword and AI queries when their sections are collapsed and reopened.
- [x] Style disclosure headings consistently with the calendar disclosure.
- [x] Keep the AI search form visually integrated without nested or duplicate borders.
- [x] Reduce sidebar height when either search section is collapsed.

#### Validation

- [x] Verify independent collapse and expansion behavior.
- [x] Verify query preservation after collapse and expansion.
- [x] Verify calendar disclosure remains independent.
- [x] EventsPage regression tests passed (13/13).
- [x] Frontend production build passed.
- [x] Manually verify the appearance at 375px and 1280px.
- [x] `git diff --check` passed.

**Scope:** Events page search disclosure presentation, responsive styling, and focused frontend regression tests. No changes to search semantics, calendar filtering logic, backend APIs, database schema, or booking lifecycle.

- [x] Keep keyword and AI search disclosures independent of the date/time filter disclosure; collapsing either search disclosure preserves its query and does not alter calendar filter state.

### 5.18 Interactive Card Image Lightboxes

**Status:** Implemented and manually verified; ready to commit.

#### Implementation

- [x] Add a reusable image lightbox component using the native HTML dialog element.
- [x] Make available EventCard images clickable and keyboard-accessible.
- [x] Make available VenueCard images clickable and keyboard-accessible.
- [x] Display enlarged images in a modal overlay.
- [x] Support closing through the close button, Escape, and backdrop clicks.
- [x] Preserve image aspect ratios with responsive viewport constraints.
- [x] Provide meaningful image descriptions and accessible control labels.
- [x] Keep missing or failed card images as non-interactive fallbacks.
- [x] Add visible keyboard focus styling to image triggers and the close button.

#### Validation

- [x] New lightbox regression tests passed (6/6).
- [x] EventCard regression tests passed (14/14).
- [x] VenueCard regression tests passed (8/8).
- [x] Full frontend test suite passed (257/257 across 35 files).
- [x] Frontend TypeScript and production build passed.
- [x] Manually verify EventCard and VenueCard lightboxes at 375px and 1280px.
- [x] Verify close button, Escape, backdrop dismissal, and visible keyboard focus.
- [x] Complete all 9 focused manual visual QA checks.
- [x] `git diff --check` passed.

**Scope:** Reusable frontend image lightbox, EventCard and VenueCard image interactions, responsive styling, accessibility, and focused regression tests. No changes to backend APIs, database schema, search behavior, or booking lifecycle.

### 5.19 Calendar Filter Clearing and Search State Reliability

**Status:** Complete — implemented, tested, committed, pushed, and manually verified.

#### Frontend Implementation

- [x] Track pending calendar filter changes independently of selected filter values.
- [x] Allow users to apply explicitly cleared date and time filters, including when clearing the final active filter.
- [x] Send explicit cleared filter selections to the natural-language search endpoint.
- [x] Reset pending filter-change state after successful keyword searches, natural-language searches, and search clearing.
- [x] Preserve existing search and calendar filtering behavior.

#### Backend Validation

- [x] Accept explicitly cleared date and time filters as valid search requests without requiring a query.
- [x] Recognize both `selected` and `cleared` filter states as explicit filter changes.
- [x] Preserve rejection of empty requests and empty filter objects.
- [x] Update the validation error message to describe the explicit filter-change requirement.
- [x] Add regression tests for cleared date, time, and combined date/time selections.

#### Regression Testing

**Frontend**

- [x] Add component tests for Apply button behavior with explicitly cleared date and time selections.
- [x] Add EventsPage regression coverage verifying cleared date and time filters are submitted together.
- [x] Verify pending state resets after a successful search.
- [x] Run complete frontend suite (272/272 tests passed).
- [x] Verify frontend TypeScript and production build.

**Backend**

- [x] Run complete backend suite (465/465 tests passed across 38 suites).
- [x] Run focused request-validator tests after final changes (35/35 passed).
- [x] Verify backend production build.
- [x] Verify request-validator coverage (96.1% statements, 93.9% branches, 100% functions).

**Final Checks**

- [x] Pass `git diff --check`.
- [x] Confirm changes are limited to intended files.
- [x] Commit and push the backend fix and roadmap update.
- [x] Verify clearing both date and time filters in the showcase application returns all 8 events without a validation error.

**Scope:** Frontend calendar filter state, search orchestration, backend request validation, and regression coverage. No API contract, database schema, or booking lifecycle changes.

### 5.20 E2E and Integration Test Database Isolation

**Status:** Completed

- [x] Load backend environment configuration before applying test database overrides.
- [x] Clear `DATABASE_URL` to prevent external database URLs from overriding test configuration.
- [x] Force E2E and integration Jest suites to use `booking_system_test` on localhost.
- [x] Preserve GitHub Actions PostgreSQL credentials and reject missing CI credentials.
- [x] Strengthen the capacity-one concurrency test to assert a `ConflictException` and its expected message.
- [x] Run the complete test pipeline: backend (475), frontend (310), E2E (17), integration (62), and database safety (49).
- [x] Validate Jest configuration and setup-script syntax using `node --check`.
- [x] Pass `git diff --check`.

### 5.21a Persist Booking Cancellation Timestamps

**Status:** Completed

Persist cancellation timestamps and expose cancellation history in My Bookings.

- [x] Add a nullable `cancelled_at` database column.
- [x] Backfill historical cancelled bookings with deterministic synthetic timestamps, without overwriting existing values.
- [x] Record the actual database-generated cancellation timestamp for new cancellations.
- [x] Return `cancelled_at` through booking cancellation and history APIs.
- [x] Display `Cancelled at` on cancelled booking records.
- [x] Verify booking and cancellation timestamps persist across refreshes and backend restarts.

#### Implementation Considerations

- Store `cancelled_at` as a persisted database timestamp rather than generating it in the frontend.
- Historical backfill values are synthetic estimates, not verified historical audit times.
- Preserve existing booking cancellation and history behavior.

### 5.21b Respect Time-Format Preference for Booking Timestamps

**Status:** Completed

Make booking timestamps in My Bookings consistent with the app-wide 12/24-hour display preference.

- [x] Make the booking card's `Booked at` timestamp respect the existing 12/24-hour display preference.
- [x] Make the `Cancelled at` timestamp respect the same preference.
- [x] Verify switching between 12-hour and 24-hour formats changes display only, without modifying the underlying timestamps.

#### Implementation Considerations

- Preserve the existing app-wide `TimeFormatContext` preference.
- Keep underlying timestamp values independent of their displayed 12-hour or 24-hour format.
- Apply consistent formatting to both booking and cancellation timestamps.

### 5.22 Repository Hooks and Automated Coverage Reporting

**Status:** Completed — November 30, 2026

#### Repository Hooks

- [x] Add lightweight Git hooks under `.githooks`.
- [x] Commit the repository hook configuration.

#### Coverage Report Automation

- [x] Configure automated coverage-history archiving through GitHub Actions.
- [x] Configure automated publication of backend and frontend coverage reports.
- [x] Preserve downloadable coverage report release artifacts.
- [x] Verify CI #433 passed.
- [x] Verify Archive Coverage History #15 completed successfully.
- [x] Verify Publish Coverage Reports #57 completed successfully.
- [x] Verify a subsequent main-branch CI run produced a published coverage release.
- [x] Verify the published release contains backend and frontend HTML coverage reports.
- [x] Verify the later Archive Coverage History #18 and Publish Coverage Reports #61 workflows completed successfully.

**Recorded coverage release:**

- Source branch: `main`
- Source commit: `005ccd4`
- CI run: `46378462029`
- Release asset: `coverage-reports-run-46378462029-attempt-1.zip`

**Completion Notes:**

- Automated coverage archiving and publication are verified.
- GitHub Releases contain downloadable backend and frontend HTML coverage reports.
- README links direct visitors to the Render Live Demo and GitHub Releases Coverage Report.

### 5.23 Legacy Database Reset Workflow Consistency

**Status:** Completed — November 30, 2026

**Commit:** `82eb801b23aaee01cd44385ddfdbd3cb9e3d54a3`

**Implementation branch:** `fix/legacy-database-reset-consistency`

- [x] Drop `idempotency_requests` and `booking_holds` in reverse dependency order.
- [x] Standardize psql `\ir` include paths using single quotes.
- [x] Wrap the successful booking deletion constraint test in a transaction and roll it back to preserve seed data.
- [x] Verify the complete reset and setup workflow against a disposable local PostgreSQL database.
- [x] Verify all six expected tables are created.
- [x] Verify all three booking-hold indexes are created.
- [x] Verify both seeded bookings survive the constraint tests.
- [x] Confirm the successful deletion test preserves booking ID 1.
- [x] Pass `git diff --check`.
- [x] Pass CI #433.
- [x] Merge the fix into `main`.
- [x] Synchronize `feature/public-demo` with the updated `main` branch.
- [x] Verify the synchronized feature branch passes CI #436.

**Scope:** Legacy database reset and setup scripts, psql include syntax, and preservation of seeded data during constraint testing. No production database reset or modification was performed.

### 5.24 Production Booking Lifecycle Verification

**Status:** Completed — December 1, 2026

#### Production Booking Lifecycle

- [x] Manually verify production booking creation and cancellation.
- [x] Confirm booking ID 35 successfully transitions from `confirmed` to `cancelled`.
- [x] Confirm the cancellation timestamp is returned by the production API and remains available after refreshing booking history.
- [x] Confirm event attendance returns to its original value after cancellation.
- [x] Confirm existing showcase bookings remain unchanged.
- [x] Verify production read requests (`GET /events`, `/venues`, and `/bookings`) return expected successful responses.
- [x] Verify production booking creation and cancellation requests return expected responses.
- [x] Confirm no unexpected application API failures or browser console/CORS errors during verification.

### 5.25 Demo Readiness and Final Verification

**Priority:** High

**Status:** Complete — the demo-readiness acceptance criteria have been verified. AI orchestration and semantic retrieval are tracked separately in Section 2.1.
The booking-history lifecycle is complete across all five My Bookings views, including cancellation,
rebooking, and persistence after refresh.

The full Events → booking → My Bookings → cancellation journey has been manually demonstrated,
including persisted booking state and event attendance updates.

Responsive layouts, narrow-screen card usability, sticky controls, desktop filter layout,
and light/dark themes have been verified across Events, Venues, and My Bookings.

Functional regression coverage includes Events and Venues filtering, synchronized 12-hour/24-hour
display preferences, My Bookings filters and cancellation, and loading, empty, error, retry, and
no-results states.

The reusable Active Filter Summary is implemented and verified across Events and Venues, including individual filter removal, Clear all, independent search-draft clearing, and loading-state transitions.

#### Public Demo and Coverage Report Presentation

Status: Complete.

Make the live booking application and its coverage reports independently discoverable to repository visitors and reviewers.

- [x] Keep the Render-hosted booking application as the primary **Live Demo** destination.
- [x] Keep the GitHub Releases-hosted backend and frontend coverage reports as a separate **Coverage Report** destination.
- [x] Investigate how to expose the live demo as a distinct GitHub deployment entry without disrupting GitHub Pages deployments.
- [x] Preserve the conventional `github-pages` environment and existing Pages deployment configuration unless a safe alternative is verified.
- [x] Ensure the Render demo and GitHub Releases coverage reports have distinct, descriptive public URLs.
- [x] Add clearly labeled **Live Demo** and **Coverage Report** links to the repository README.
- [x] Verify successful CI runs automatically publish updated coverage reports.
- [x] Verify coverage report publishing does not affect the live booking application.

#### Regression Test Baseline

**Historical verification snapshot:** At the time this milestone was completed, the centralized test suites passed: 501 backend tests across 40 suites, 324 frontend tests across 40 files, 61 Playwright browser tests, 17 E2E tests, and 62 integration tests. Backend statement coverage was 91.89%, and frontend statement coverage was 95.02%.

Playwright specs are centralized under `0. tests/frontend/e2e/`, and the health controller test is included in the centralized backend test structure. Vitest excludes Playwright specs from unit-test discovery. The full CI/CD pipeline passed after these test-structure changes, including the deployment workflow.
The demo-readiness milestone is complete; remaining work proceeds under Deployment and Production Readiness.

Close the remaining gaps between the implemented features and a dependable portfolio demonstration. Focus on the existing booking lifecycle and the Events, Venues, and My Bookings experience.

#### Booking History Lifecycle Verification

- [x] Manually verify the All booking-history view.
- [x] Manually verify the Upcoming booking-history view.
- [x] Manually verify the Happening Now booking-history view.
- [x] Manually verify the Past booking-history view.
- [x] Manually verify the Cancelled booking-history view.
- [x] Verify cancellation updates the relevant booking-history view.
- [x] Verify a cancelled booking remains represented in history.
- [x] Verify the user can book the same event again after cancellation.
- [x] Refresh the application and verify the resulting booking state persists.

#### Cross-Page Demonstration

- [x] Browse Events and inspect an event's details.
- [x] Create a booking through the Events page.
- [x] Verify the booking appears in My Bookings.
- [x] Cancel the booking through the existing booking workflow.
- [x] Verify the resulting cancelled state in My Bookings.
- [x] Refresh the relevant pages and verify the persisted state.
- [x] Confirm event attendance reflects the active booking state.

#### Responsive and Visual Regression

- [x] Verify the Events, Venues, and My Bookings layouts at representative phone, tablet, laptop, and desktop widths.
- [x] Verify the Events desktop search row and filter sidebar remain sticky, with the sidebar positioned beneath the search row and an opaque background preventing event cards from showing through its gaps.
- [x] Verify the Events sidebar's sticky offset updates when AI Search expands and collapses.
- [x] Verify the Events search row and sidebar stack and scroll normally at mobile/tablet widths.
- [x] Verify sticky controls across pages do not obscure page content or prevent access to results.
- [x] Check for text overflow, cramped layouts, and unnecessary horizontal scrolling.
- [x] Verify card images, metadata, and actions remain usable at narrower widths.
- [x] Check visual consistency across light and dark themes.
- [x] Verify the Venues Location search-clear control remains visible in red in both light and dark themes.
- [x] Investigate the Events search placeholder clipping at 320px.
- [x] Review the horizontal distribution and compactness of Events filters on desktop.
- [x] Investigate the capitalization of the Venue page's LOCATION label.
- [x] Review date, time, status, and metadata consistency across card types.

#### Functional Regression

- [x] Manually verify Events keyword search, calendar filtering, venue filtering, and independent search clearing, including preservation of the last submitted keyword when calendar filters are applied or cleared.
- [x] Add automated regression coverage for preserving the submitted Events keyword when calendar filters are applied or cleared; focused keyword-search and calendar-filtering suites pass (14/14 tests).
- [x] Implement and regression-test the shared 12-hour/24-hour display preference across Events and My Bookings, including venue-to-Events client-side navigation, preserving 24-hour underlying values and the existing 24-hour Booked at display.
- [x] Manually verify Venues keyword search, all four venue-type filters, location filtering (including no-results), and independent clearing of the venue-type and location filters.

#### Shared Active Filter Summary and Filter Clearing

- [x] Implement a reusable Active Filter Summary component shared by Events and Venues.
- [x] Display active-filter chips, result counts, and a context-appropriate hint.
- [x] Allow individual active-filter chips to be removed.
- [x] Implement Clear all behavior for the active filters.
- [x] Keep Events calendar draft selections separate from successfully applied filters.
- [x] Preserve unrelated URL parameters and the URL hash when removing the Events venue filter.
- [x] Make Venues location filtering submit-based, keeping draft input separate from the applied location.
- [x] Remove the native location-input clear control while retaining removable-filter chip indicators.
- [x] Ensure keyword and AI Clear query controls clear only their respective draft inputs without changing applied filters or results.
- [x] Keep the Events loading indicator visible until unfiltered events finish reloading after Clear all.
- [x] Add regression coverage for individual filter removal, final-filter removal, URL preservation, Clear all, independent search clearing, and loading-state transitions.
- [x] Manually verify all 11 Active Filter Summary acceptance checks, including responsive layouts and light/dark themes.
- [x] Pass the complete test pipeline against the latest changes: 465 backend, 309 frontend, 17 E2E, 62 integration, and 49 database-safety checks (902 total).
- [x] Pass backend and frontend production builds against the latest changes.
- [x] Pass `git diff --check`.

- [x] Verify My Bookings filters and cancellation behavior.
- [x] Verify loading, empty, error, retry, and no-results states where applicable.
- [x] Verify card image viewer interactions, including keyboard and mobile behavior.
- [x] Verify booking creation, cancellation, error handling, and duplicate-request prevention through existing automated tests, including cancellation state updates across active booking filters without refetching.
- [x] Verify persistent booking cancellation through backend E2E coverage.

#### Verification Constraints

- Prefer existing automated coverage over duplicating tests for already-covered behavior.
- The existing backend E2E suite verifies booking creation, history retrieval, cancellation, and the persisted cancelled status.
- Existing frontend tests cover booking interactions and page-level behavior.
- Use manual browser verification for the complete cross-page demonstration rather than introducing a browser automation framework solely to connect existing test layers.
- Add regression tests when verification reveals a concrete uncovered behavior or defect.
- Preserve the local `booking_system_showcase` database. Do not reset or reseed it during verification.

#### Definition of Done

- [x] All five My Bookings views have been manually verified.
- [x] Cancellation and rebooking have been verified, including persistence after refresh.
- [x] The complete Events → booking → My Bookings → cancellation journey works.
- [x] Representative responsive layouts and light/dark themes have been checked.
- [x] Any actual defects discovered during verification have been resolved and retested.

### 5.26 Deployment Planning

- [x] Evaluate hosting options for the React frontend, NestJS backend, and PostgreSQL database.
- [x] Select hosting based on cost, reliability, and operational simplicity.
- [x] Configure and verify the production frontend API URL and backend CORS allowlist.
- [x] Document the production architecture, environment variables, and deployment configuration in the README.

### 5.27 Backend and Database Deployment

- [x] Deploy the NestJS backend.
- [x] Provision and configure PostgreSQL.
- [x] Configure secure database connections and connection pooling.
- [x] Apply the current database schema and indexes without destroying existing data.
- [x] Initialize intentional showcase data.
- [x] Confirm structured logging and request IDs work in production.

### 5.28 Frontend Deployment

- [x] Build and deploy the React frontend to Render.
- [x] Configure the production backend URL.
- [x] Host the production booking application on Render rather than GitHub Pages.
- [x] Publish backend and frontend coverage reports through GitHub Releases.
- [x] Verify the Render-hosted booking application is publicly accessible.
- [x] Verify the deployed backend permits the Render frontend origin through CORS.
- [x] Verify production GET and OPTIONS requests return the expected CORS headers.
- [x] Verify client-side routing and direct page refreshes.
- [x] Verify HTTPS.
- [x] Ensure secrets and privileged configuration are never exposed to the frontend.

### 5.29 Continuous Integration and Deployment

- [x] Configure GitHub Actions to run CI on pushes and pull requests.
- [x] Configure the Render frontend service to deploy after CI checks pass.
- [x] Configure the Render backend service to deploy after CI checks pass.
- [x] Confirm both Render services track the intended production branch.
- [x] Verify a successful CI run triggers automatic frontend and backend deployments (`35acccd`).
- [x] Verify a failed CI run prevents automatic deployment (`b81b1a8`).
- [x] Confirm both deployed services run the expected commit (`35acccd`).
- [x] Verify the recovery commit passes CI and automatically deploys to both Render services (`c55cf69`).
- [x] Verify the coverage-history workflow archives and publishes coverage reports successfully.
- [x] Verify the CORS fix deploys successfully through the existing Render deployment pipeline (`8f5bb08`).

### 5.30 Final Portfolio Presentation

**Priority:** Medium

**Status:** In Progress

Make the project easy to understand and evaluate. Present the implemented functionality accurately and direct reviewers to the deployed application.

#### Screenshots

- [x] Capture polished desktop screenshots of the Events page.
- [x] Capture polished desktop screenshots of the Venues page.
- [x] Capture polished desktop screenshots of Booking History.
- [x] Capture representative mobile screenshots.
- [x] Use the deployed application for final screenshots once deployment is complete.
- [x] Ensure screenshots show representative showcase data and meaningful application states.

#### README Presentation

- [x] Verify the README accurately describes implemented functionality.
- [x] Ensure architecture and technology descriptions do not imply unimplemented features.
- [x] Include the deployed application URL.
- [x] Include clear setup and deployment instructions.
- [x] Present screenshots of the strongest implemented features.
- [x] Verify all README screenshot links resolve correctly on GitHub.
- [x] Ensure the README and roadmap agree on project status.

#### Definition of Done

- [x] The README links to the working public application.
- [x] Screenshots communicate the main user workflows and responsive presentation.
- [x] Architecture, technology, and feature descriptions accurately reflect the implementation.

### 5.31 Showcase Data and Booking Workflow

**Status:** Complete

Prepare and preserve a representative dataset for the portfolio demonstration while keeping development fixtures and edge cases separate.

#### Showcase Database

- [x] Inspect duplicate Bahen Centre records and their associated events and bookings.
- [x] Identify canonical Bahen Centre venue ID `6`.
- [x] Preserve existing development fixtures, including venue IDs `1` and `3`, in `seed data/seed.sql`.
- [x] Keep duplicate development records available for testing rather than deleting useful fixtures.
- [x] Create a focused showcase seed separate from the general development seed.
- [x] Inspect foreign-key relationships and seed ordering.
- [x] Create an isolated, create-only showcase database initialization script.
- [x] Verify the showcase database contains:
  - [x] 4 venues.
  - [x] 8 events.
  - [x] 1 demo user.
  - [x] 4 confirmed bookings.
  - [x] 0 active booking holds.
- [x] Verify development-only records such as Moss Park Espresso and Meet and Greet are absent from the showcase database.
- [x] Verify repeated showcase seeding is idempotent.
- [x] Confirm Alice and Bob's development bookings remain intact in `booking_system`.
- [x] Run the database safety test suite successfully (49 tests).

#### Data Verification

- [x] Verify migration and update behavior against the showcase database.
- [x] Verify the Venues page displays the intended showcase data.
- [x] Verify the Booking History page displays the intended demo bookings.
- [x] Confirm development seed fixtures still cover useful edge cases.
- [x] Review data consistency across Events, Venues, and Booking History.
- [x] Ensure the dataset supports a realistic end-to-end booking demonstration.

#### End-to-End Demonstration

- [x] Demonstrate browsing events and venues.
- [x] Demonstrate searching and filtering events.
- [x] Demonstrate creating and confirming a booking.
- [x] Demonstrate cancellation and the resulting booking status.
- [x] Verify booking history reflects the expected changes.
- [x] Review and resolve issues discovered during the demonstration.

**Manual demonstration verified (November 24, 2026):**

- Searched for Creative Writing Workshop: Finding Your Voice.
- Confirmed all eight showcase events returned after clearing the search.
- Verified both Toronto Reference Library events through venue filtering.
- Created a booking and confirmed attendance increased from 0/24 to 1/24.
- Verified the booking appeared in My Bookings.
- Cancelled the booking and confirmed it disappeared from My Bookings.
- Refreshed both pages and confirmed attendance returned to 0/24 and the cancellation persisted.

#### Data Safety Constraints

- Preserve useful development records and edge-case fixtures.
- Do not change venue IDs or relationships without checking dependent records.
- Keep development fixtures and portfolio showcase data separate.
- Do not use destructive database initialization or reset behavior for showcase setup.

### 5.32 Security Regression Coverage

**Status:** Complete — locally and CI verified
Add automated regression checks to prevent accidental exposure of private backend configuration and unintended API response fields.

**API Response Shape Protection**

- [x] Add exact response-key assertions for public event endpoints.
- [x] Add exact response-key assertions for public venue endpoints.
- [x] Add exact response-key assertions for booking creation and booking history.
- [x] Verify response shapes at the HTTP serialization boundary through E2E tests.

**Frontend Production Bundle Security**

- [x] Add an automated scanner for private environment variable names.
- [x] Check the production bundle against populated private environment values without printing secrets.
- [x] Detect common credential patterns, including PostgreSQL connection URLs, Google API keys, AWS access keys, and PEM private keys.
- [x] Integrate the scanner into CI immediately after the frontend production build.
- [x] Reuse the verified production build in subsequent CI steps rather than rebuilding it.

**Verification**

- [x] Verify the frontend security scanner locally.
- [x] Verify the updated API response-shape E2E tests locally.
- [x] Commit the security regression suite.
- [x] Push changes and verify the updated GitHub Actions workflow passes.
- [x] Verify CI artifact generation and uploads remain functional.

### 5.33 Strict API Input Validation

**Priority:** High

**Status:** Complete — global validation, strict route ID validation, booking DTO validation, and HTTP regression coverage implemented and verified.

Establish strict server-side validation for untrusted API inputs so malformed, unexpected, or out-of-range values are rejected before reaching application business logic or database operations.

**Implementation**

- [x] Audit API controllers and their request body, query parameter, and route parameter handling.
- [x] Introduce a booking request DTO using `class-validator` and `class-transformer`; retain existing domain validation for search request bodies and filters.
- [x] Configure a global `ValidationPipe` with `whitelist`, `forbidNonWhitelisted`, and `transform` enabled.
- [x] Validate all numeric route IDs used by event, booking, hold, venue, and booking-history endpoints as positive safe integers.
- [x] Validate search query parameter types and reject repeated parameters; retain existing search keyword and filter validation.
- [x] Enforce applicable request constraints, including positive integer user IDs, required fields, unexpected-property rejection, and existing search input constraints.
- [x] Ensure validation occurs before service operations and database access.
- [x] Add HTTP regression tests for missing fields, invalid types, unexpected properties, malformed identifiers, and repeated query parameters.

**Verification**

- Backend test suite: 41 suites and 524 tests passed.
- Backend build: passed.
- Statement coverage: 92.51%.
- Focused HTTP validation suite: 23 tests passed.

**Security requirement:** Client-side validation is for usability only. The backend must independently validate untrusted inputs.

### 5.34 Secure API Error Handling

**Priority:** High

**Status:** Complete — global 5xx response sanitization and regression coverage implemented and verified.

Ensure unexpected server errors expose only a generic response to API clients while retaining original exception diagnostics for server-side debugging.

**Implementation**

- [x] Review the existing global exception filter and relevant service-layer exception patterns.
- [x] Sanitize all HTTP 5xx responses with a generic client-facing message while preserving the original HTTP status code.
- [x] Preserve expected 4xx responses and their existing client-facing messages.
- [x] Keep original exception details and stack traces in server-side error logs.
- [x] Add unit regression tests for HTTP exceptions, unexpected Error instances, and non-Error thrown values.
- [x] Add HTTP-level regression tests confirming sensitive 500/503 details are not exposed and expected 404 responses remain unchanged.
- [x] Run the complete backend test suite and production build.

**Security requirement:** Original 5xx exception details remain server-side and are not included in public API responses.

**Verification — December 1, 2026**

- Global exception filter unit tests: 7/7 passed.
- Global exception filter HTTP tests: 4/4 passed.
- Full backend suite: 42 suites and 528 tests passed.
- Backend production build: passed.
- Global exception filter coverage: 100% statements, branches, functions, and lines.
- `git diff --check`: passed.

**Scope note:** This completion covers global 5xx response sanitization. An exhaustive audit of all controller, database, Gemini, logging-redaction, and health-endpoint behavior was not part of this implementation.

### 5.35 API Rate Limiting and Abuse Protection

**Priority:** Medium

**Status:** Implemented and verified — endpoint-specific limits, retry headers, backend build, lint, full backend test suite, and Render proxy-hop verification pass.

Protect the backend against excessive request volume and abuse of sensitive or resource-intensive operations.

**Implementation**

- [x] Integrate NestJS rate limiting using `@nestjs/throttler`.
- [x] Establish a global limit of 100 requests per minute.
- [x] Configure a stricter limit of 5 requests per minute for natural-language event search.
- [x] Apply a limit of 10 requests per minute to booking creation, hold confirmation, cancellation, and hold deletion.
- [x] Return HTTP `429 Too Many Requests` when a configured limit is exceeded.
- [x] Verify retry information provided by the throttler and document its behavior.
- [x] Verify the three-hop trusted proxy configuration against the actual Render deployment topology, including forged X-Forwarded-For headers.
- [x] Add HTTP regression tests for requests within and beyond an endpoint-specific limit.
- [x] Add application-level regression coverage for the production `AppModule` wiring and actual 5/minute and 10/minute endpoint settings.
- [x] Centralize rate-limit values in `4. backend/src/config/rate-limits.ts`.

**Verification**

- [x] Backend production build passed.
- [x] Full backend suite passed: 44 suites and 535 tests.
- [x] Focused HTTP rate-limit tests passed: 2 suites and 7 tests.
- [x] Backend lint passed.
- [x] `git diff --check` passed.

**Header behavior:** Allowed requests receive `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `X-RateLimit-Reset`. Rejected requests receive `Retry-After`. Reset and retry values are expressed in seconds.

**Technical consideration:** Rate limits currently use in-memory storage and are suitable for a single backend instance. Evaluate shared storage, such as Redis, if the application moves to multiple backend instances. The configured `trust proxy` value assumes one trusted proxy hop and must be confirmed against Render's actual deployment topology.

**Security requirement:** Rate limiting must complement existing idempotency, transaction, and concurrency protections rather than replace them.

**Render proxy verification — December 1, 2026**

- Confirmed the deployed three-hop proxy configuration reports the actual client IP.
- Tested normal and forged `X-Forwarded-For` headers; the forged address did not alter `req.ip`.
- Confirmed the final deployment was Live on the consolidated commit and the temporary diagnostic endpoint returned HTTP 404 after cleanup.

### 5.36 Booking Attendance Updates and Success-State Correctness

**Status:** Completed

- [x] Update the affected event's displayed attendance count immediately after successful booking creation, without requiring a page refresh.
- [x] Keep the booking-success state and displayed attendance count synchronized.
- [x] Preserve correct attendance counts after navigation and page refresh.
- [x] Add regression coverage verifying the attendance count updates immediately after successful booking.
- [x] Ensure failed bookings never display a successful attendance update.
- [x] Verify cancellation decrements attendance and restores booking availability.

**Implementation and verification notes:**

- Updated `EventsPage` to increment the matching event's attendance count immediately after successful booking creation.
- Added regression tests covering initial attendance (`0 / 10`), successful booking (`1 / 10`), and failed booking (attendance remains `0 / 10`).
- Manually verified attendance remains correct after navigation and page refresh.
- Passed all 273 frontend tests across 36 test files at the time of verification.
- Passed TypeScript compilation and the Vite production build.

**Scope:** Booking lifecycle semantics, database schema, and API contract were not changed.

### 5.37 Automated Dependency Security Auditing

**Priority:** Medium

**Status:** Completed

**Initial dependency audit — December 1, 2026**

| Dependency tree |      Full audit | Production-only audit |
| --------------- | --------------: | --------------------: |
| Root            |               0 |                     0 |
| Frontend        |               0 |                     0 |
| Backend         |     19 moderate |                     0 |
| **Total**       | **19 moderate** |                 **0** |

- Resolved the actionable high-severity `ws` vulnerability without forcing breaking upgrades.
- Remaining findings involve moderate-severity development dependencies, including `glob` and `minimatch`, through Nest CLI and Jest tooling.
- Complete remediation may require a breaking Nest CLI major-version upgrade. This remains deferred pending compatibility review.
- No high- or critical-severity vulnerabilities remain in the full dependency audits.
- All three production-only audits report zero vulnerabilities.

**Implementation**

- [x] Audit dependencies and lockfiles across the root, frontend, and backend npm projects.
- [x] Run `npm audit` and review vulnerabilities by severity, dependency usage, and available fixes.
- [x] Resolve actionable high-severity vulnerabilities without introducing unnecessary breaking upgrades.
- [x] Verify production-only audits report zero vulnerabilities across all three projects.
- [x] Document remaining moderate development-dependency findings and deferred breaking upgrades.
- [x] Create reusable root command `npm run audit:all` to audit all three dependency trees.
- [x] Include production-only audit results in the consolidated report.
- [x] Define CI severity thresholds and failure behavior.
- [x] Add the consolidated audit command to GitHub Actions.
- [x] Configure weekly Dependabot updates for root npm, frontend npm, backend npm, and GitHub Actions.
- [x] Confirm Dependabot recognizes all four dependency manifests and workflow configuration on the default branch.
- [x] Verify the automated dependency audit workflow in GitHub Actions.
- [x] Review initial Dependabot update jobs and their outcomes.

**Initial Dependabot run — December 1, 2026**

- Dependabot opened 17 update pull requests (#31–#47).
- Frontend and backend update checks reached GitHub's default five-open-PR limit; no dependency-resolution failure was reported.
- Root npm and GitHub Actions update checks completed successfully.

**CI security policy**

- High- or critical-severity vulnerabilities in any dependency tree fail the audit.
- Moderate- and low-severity findings are reported but do not fail CI.
- Production dependencies must remain free of high- and critical-severity vulnerabilities.
- Dependency updates must be reviewed and tested before acceptance.

**Security requirement:** Continue monitoring accepted development-dependency vulnerabilities and revisit deferred upgrades when compatible fixes become available. Never use `npm audit fix --force` to bypass breaking changes.

### 5.38 Deployment and Production Readiness

**Priority:** High

**Status:** Completed

Deploy the application so recruiters and other viewers can access a working demonstration without running the project locally.

#### Production Verification

##### Initial Production Smoke Test — November 28, 2026

- [x] Verify the production frontend loads successfully.
- [x] Verify the backend health endpoint responds successfully.
- [x] Verify the backend events endpoint returns event data.
- [x] Verify the frontend successfully retrieves and displays events.

**Additional Events page and browser verification:**

- [x] Verify the production Events page displays event cards.
- [x] Verify production keyword search finds `Coffee, Careers & Connections`.
- [x] Verify production `GET /events` returns HTTP 200 with the expected CORS origin.
- [x] Verify production `OPTIONS /events` returns HTTP 204 with the expected Render frontend CORS origin.
- [x] Verify the browser reports no CORS errors or uncaught exceptions.

- [x] Verify the production Venues and Booking History pages.
- [x] Verify production keyword search finds `Coffee, Careers & Connections` (see checks above).
- [x] Verify Gemini-powered natural-language search in production.
- [x] Verify booking creation, cancellation, and history.
- [x] Verify deployed backend validation behavior.
- [x] Confirm automated PostgreSQL integration tests cover concurrency-sensitive booking behavior.
- [x] Verify loading, empty, and error states.
- [x] Verify behavior when the Gemini API key is missing or the provider is unavailable.
- [x] Verify showcase data and bookings persist across backend restarts and redeployments.
- [x] Verify responsive layouts and light/dark themes.
- [x] Verify the browser console has no errors or uncaught exceptions.
- [x] Inspect backend logs for production errors.
- [x] Confirm the application works without local development dependencies.
- [x] Record the public application URL and deployment instructions in the README.

##### Gemini Relative-Date Search — December 1, 2026

**Deployment verified:** Render deployment `d55fe6b`.

- [x] Verify the original query, "Find technology meetups this week", no longer returns HTTP 502.
- [x] Verify the natural-language search endpoint returns HTTP 201 for the original reproducing query.
- [x] Verify "Find technology meetups next week" returns Toronto AI Builders Meetup on December 10, 2026.
- [x] Verify "Find events this weekend" returns Coffee, Careers & Connections on December 5, 2026.
- [x] Confirm the returned event dates are consistent with the relative-date queries.
- [x] Verify backend startup succeeds and the health endpoint returns HTTP 200.

The original `THIS_WEEK` validation regression is resolved in production. Three representative
relative-date searches were successfully exercised against the deployed Gemini-powered search
workflow. The backend started successfully and its health endpoint responded as expected.
The production verification checklist above records the additional application, provider-failure,
loading/error-state, persistence, and deployment checks completed for this milestone.

#### Deployment Constraints

- [x] Never commit secrets or production credentials.
- [x] Never expose database credentials or privileged backend configuration to the frontend.

> **Design note:** See [ADR-001](decisions/ADR-001-security-scanner-test-fixtures.md) for the rationale behind splitting credential-like test fixtures and the planned improvement to make the source scanner fixture-aware.

- [x] Do not use destructive database initialization or reset scripts in production.
- [x] Preserve existing database safety protections.
- [x] Keep deployment reproducible and document the required configuration.
- [x] Avoid introducing infrastructure solely to add résumé keywords.

#### Definition of Done

- [x] The frontend and backend are publicly accessible.
- [x] The deployed application uses the intended production database and showcase data.
- [x] Core browsing, search, booking, cancellation, and persistence workflows pass production smoke testing.
- [x] Production configuration and deployment instructions are documented.

### 5.39 Repository-Wide ESLint and Type-Safety Remediation

**Priority:** High

**Status:** Completed — December 9, 2026

Establish and enforce consistent repository-wide linting standards, eliminate existing lint violations, and improve TypeScript safety and maintainability across backend, frontend, integration, and test code.

#### Tooling Setup

- [x] Introduce ESLint as the repository-wide static analysis tool.
- [x] Configure ESLint for the root, backend, frontend, and test code.
- [x] Integrate TypeScript-aware lint rules.
- [x] Configure Prettier for consistent code formatting.
- [x] Verify the tooling works across the repository.
- [x] Commit and push the ESLint and Prettier tooling configuration.

#### Lint Remediation

- [x] Establish the initial repository-wide lint baseline: 4,881 findings (4,729 errors and 152 warnings).
- [x] Resolve all ESLint errors across backend, frontend, shared utilities, and test code.
- [x] Resolve all ESLint warnings without weakening the configured lint rules.
- [x] Replace unsafe test fixtures, loosely typed mocks, and unnecessary type assertions with appropriately typed implementations.
- [x] Improve database query and transaction helper typing in backend tests.
- [x] Correct asynchronous test and controller handling to eliminate unhandled-promise warnings.
- [x] Improve HTTP test helper and logger mock typing.
- [x] Preserve existing application behavior and test coverage while resolving lint violations.

#### Verification

- [x] Run the full repository ESLint check.
- [x] Verify zero ESLint errors.
- [x] Verify zero ESLint warnings.
- [x] Run targeted regression test suites after remediation.
- [x] Confirm the final ESLint command exits successfully (exit code 0).

#### Files Affected

The remediation modified 38 tracked files across the following categories. Error and warning counts represent the number of findings resolved in each file.

##### Development Documentation

| File                                       | Errors Resolved | Warnings Resolved |
| ------------------------------------------ | --------------: | ----------------: |
| `0. documentation/DEVELOPMENT_WORKFLOW.md` |             N/A |               N/A |
| **Category total**                         |         **N/A** |           **N/A** |

##### Backend AI Tests

| File                                                        | Errors Resolved | Warnings Resolved |
| ----------------------------------------------------------- | --------------: | ----------------: |
| `0. tests/backend/ai/geminiEventRanker.test.ts`             |             116 |                 0 |
| `0. tests/backend/ai/geminiSearchInterpreter.test.ts`       |             197 |                 0 |
| `0. tests/backend/ai/geminiSearchInterpreterErrors.test.ts` |              42 |                 0 |
| **Category total**                                          |         **355** |             **0** |

##### Backend Booking Tests

| File                                                      | Errors Resolved | Warnings Resolved |
| --------------------------------------------------------- | --------------: | ----------------: |
| `0. tests/backend/bookings/bookingHistory.test.ts`        |              93 |                 1 |
| `0. tests/backend/bookings/bookingHoldExpiration.test.ts` |              73 |                 1 |
| `0. tests/backend/bookings/bookings.controller.test.ts`   |              35 |                 4 |
| `0. tests/backend/bookings/cancelBooking.test.ts`         |              64 |                21 |
| `0. tests/backend/bookings/confirmHold.test.ts`           |              71 |                 3 |
| `0. tests/backend/bookings/createBooking.test.ts`         |             115 |                38 |
| **Category total**                                        |         **451** |            **68** |

##### Backend Database, Event, and Venue Tests

| File                                                  | Errors Resolved | Warnings Resolved |
| ----------------------------------------------------- | --------------: | ----------------: |
| `0. tests/backend/database/databaseService.test.ts`   |             314 |                 5 |
| `0. tests/backend/events/getAllEvents.test.ts`        |              34 |                 8 |
| `0. tests/backend/events/getAvailability.test.ts`     |              39 |                 6 |
| `0. tests/backend/events/getEvent.test.ts`            |              22 |                 5 |
| `0. tests/backend/events/search/searchEvents.test.ts` |             142 |                29 |
| `0. tests/backend/venues/getAllVenues.test.ts`        |              27 |                 0 |
| `0. tests/backend/venues/getVenue.test.ts`            |              21 |                 3 |
| **Category total**                                    |         **599** |            **56** |

##### Backend Test Fixtures and Helpers

| File                                                     | Errors Resolved | Warnings Resolved |
| -------------------------------------------------------- | --------------: | ----------------: |
| `0. tests/backend/fixtures/shared/sharedTestFixtures.ts` |               0 |                 0 |
| `0. tests/backend/helpers/bookingTestHelpers.ts`         |              24 |                 0 |
| `0. tests/backend/helpers/eventsTestHelpers.ts`          |              10 |                 0 |
| `0. tests/backend/helpers/idempotencyHelpers.test.ts`    |              82 |                 0 |
| `0. tests/backend/helpers/usersTestHelpers.ts`           |               4 |                 0 |
| `0. tests/backend/helpers/venuesTestHelpers.ts`          |               6 |                 0 |
| **Category total**                                       |         **126** |             **0** |

##### Backend Observability and Logging Tests

| File                                                            | Errors Resolved | Warnings Resolved |
| --------------------------------------------------------------- | --------------: | ----------------: |
| `0. tests/backend/observability/appRateLimiting.http.test.ts`   |             118 |                 0 |
| `0. tests/backend/observability/globalException.filter.test.ts` |              99 |                 0 |
| `0. tests/backend/observability/globalException.http.test.ts`   |              80 |                 0 |
| `0. tests/backend/observability/rateLimiting.http.test.ts`      |              89 |                 0 |
| `0. tests/backend/observability/requestId.middleware.test.ts`   |              81 |                 0 |
| `0. tests/backend/observability/structuredLogger.test.ts`       |             111 |                10 |
| `0. tests/backend/observability/structuredLoggerHelpers.ts`     |               1 |                 0 |
| **Category total**                                              |         **579** |            **10** |

##### Backend Search and Validation Tests

| File                                                                        | Errors Resolved | Warnings Resolved |
| --------------------------------------------------------------------------- | --------------: | ----------------: |
| `0. tests/backend/search/naturalLanguageSearch.test.ts`                     |             368 |                 0 |
| `0. tests/backend/search/reconcileNaturalLanguageSearchTimeFilters.test.ts` |             100 |                 0 |
| `0. tests/backend/search/validateNaturalLanguageSearchPlan.test.ts`         |             136 |                 0 |
| `0. tests/backend/search/validateSearchFilters.test.ts`                     |              34 |                 0 |
| `0. tests/backend/validation/api-input-validation.test.ts`                  |             192 |                 6 |
| **Category total**                                                          |         **830** |             **6** |

##### Frontend and Integration Tests

| File                                                                         | Errors Resolved | Warnings Resolved |
| ---------------------------------------------------------------------------- | --------------: | ----------------: |
| `0. tests/frontend/pages/EventsPage/EventsPage.activeFilterSummary.test.tsx` |               1 |                 0 |
| `0. tests/integration/bookings/holdCreation.integration.test.ts`             |               1 |                 0 |
| `0. tests/utils/testHelpers.ts`                                              |               0 |                 0 |
| **Category total**                                                           |           **2** |             **0** |

**File-level breakdown:** The current categorized breakdown documents 38 files and accounts for 2,942 errors and 140 warnings. The complete original ESLint report contains 331 file entries, with findings in 83 files. The remaining file-level findings have not yet been categorized in this breakdown.

**Recorded results:**

| Metric              | Initial | Final |
| ------------------- | ------: | ----: |
| ESLint errors       |   4,729 |     0 |
| ESLint warnings     |     152 |     0 |
| Total findings      |   4,881 |     0 |
| Files analyzed      |     331 |   N/A |
| Files with findings |      83 |     0 |

**Implementation notes:**

- The tooling setup and lint remediation were completed in separate commits.
- The ESLint and Prettier tooling configuration was committed and pushed in `3ec6fa2`.
- The lint-remediation changes passed the full repository lint check and were committed and pushed in `0e12aa4`.
- Console logging and test-output cleanup were completed separately under milestone 5.40 in `c567de2`.

**Scope:** Repository-wide ESLint and Prettier tooling, TypeScript type safety, test-code and shared test-utility remediation, and regression verification.
No intentional changes to booking behavior, API contracts, database schema, or production functionality.

### 5.40 Repository-Wide Test Output and Logging Cleanup

**Priority:** Medium

**Status:** Completed — December 9, 2026

Reduce unnecessary console output and redundant logging across the repository's test, development, and backend workflows. Improve test readability and operational signal-to-noise ratio while preserving meaningful error reporting, failure diagnostics, and production observability.

#### Backend Test Output

- [x] Suppress routine NestJS framework logs in HTTP and end-to-end tests.
- [x] Disable HTTP request completion logging in test environments while preserving production request logging.
- [x] Suppress successful booking hold expiration logs during tests while retaining error reporting.
- [x] Preserve useful test failure output and diagnostic information.
- [x] Configure hierarchical Vitest tree reporting for frontend tests.

#### Backend and Application Logging

- [x] Review backend logging for redundant output already covered by the structured logging infrastructure.
- [x] Remove redundant Node.js startup version output.
- [x] Preserve structured production logging and operationally useful diagnostics.
- [x] Retain meaningful error reporting and failure-path logging.

#### PostgreSQL and Database Workflow Output

- [x] Reduce unnecessary PostgreSQL command output in end-to-end database setup.
- [x] Use quiet PostgreSQL client execution where routine output is unnecessary.
- [x] Simplify database connection cleanup output without weakening setup behavior.
- [x] Harden local E2E database authentication by explicitly selecting the local PostgreSQL role and clearing inherited password credentials.
- [x] Update database safety tests to verify the revised setup commands.

#### Repository-Wide Console Audit

- [x] Search source files across the repository for `console.log` and other direct console methods.
- [x] Review all identified occurrences and classify intentional versus redundant output.
- [x] Remove the redundant coverage metadata JSON dump because the generated metadata file is already consumed by CI workflows.
- [x] Preserve intentional benchmark progress, evaluation summaries, security audit findings, utility output, and failure diagnostics.
- [x] Verify that remaining direct console statements serve a useful diagnostic, operational, or user-facing purpose.

#### Verification

- [x] Run the full backend unit test suite: 660 tests across 46 suites.
- [x] Run the full frontend unit test suite: 326 tests across 40 files.
- [x] Run end-to-end tests: 17 tests.
- [x] Run integration tests: 62 tests.
- [x] Run database safety tests: 50 tests.
- [x] Run production smoke tests: 11 tests.
- [x] Run browser / Playwright tests: 73 tests.

**Additional AI Evaluation Results:**

- [x] Verify Gemini main evaluation: 50/50 cases.
- [x] Verify Gemini holdout evaluation: 35/35 cases.
- [x] Verify objective-scored Gemini cases: 14/14 cases.

**Recorded results:**

| Test category              |            Passed |
| -------------------------- | ----------------: |
| Backend unit tests         |         660 / 660 |
| Frontend unit tests        |         326 / 326 |
| End-to-end tests           |           17 / 17 |
| Integration tests          |           62 / 62 |
| Database safety tests      |           50 / 50 |
| Production smoke tests     |           11 / 11 |
| Browser / Playwright tests |           73 / 73 |
| **Repository test total**  | **1,199 / 1,199** |

**Implementation notes:**

- The cleanup was committed and pushed separately from the ESLint/Prettier tooling and lint-remediation work.
- Completed in commit `c567de2`.
- The console inventory reviewed 337 source files and identified 213 direct console calls.
- One redundant JSON metadata dump was removed; the remaining 212 direct console calls were reviewed and intentionally preserved.
- The console inventory was a source-level audit of direct console methods, not an AST-level audit of every possible logging mechanism.
- Meaningful operational logging, error reporting, benchmark output, security audit output, and failure diagnostics were preserved.

### 5.41 Safe Document Embedding Backfill and Dry-Run Tooling

**Priority:** High

**Status:** Completed — December 10, 2026

Implement a controlled document-embedding backfill workflow for event and venue records. Provide a read-only dry-run mode that can classify the required embedding changes before any write-enabled backfill is authorized.

#### Database Transaction Safety

- [x] Add a reusable `DatabaseService.readOnlyTransaction()` helper.
- [x] Begin transactions with PostgreSQL `BEGIN READ ONLY`.
- [x] Roll back successful read-only transactions rather than committing them.
- [x] Safely attempt rollback after transaction or callback failures.
- [x] Always release the acquired database client.
- [x] Preserve the original transaction error if rollback also fails.

#### Document Embedding Dry Run

- [x] Inspect event and venue source records using the read-only transaction client.
- [x] Calculate content hashes using the same source-content representation as the write-enabled backfill.
- [x] Classify missing embeddings as would-insert.
- [x] Classify changed content or embedding models as would-update.
- [x] Classify unchanged content and model combinations as skipped.
- [x] Collect per-document inspection failures without losing subsequent inspection results.
- [x] Use savepoints to recover from individual PostgreSQL lookup failures.
- [x] Avoid embedding-provider calls and database writes during dry-run execution.

#### CLI Safety and Reporting

- [x] Add an exclusive `--dry-run` mode.
- [x] Preserve the non-connecting `--inspect` mode.
- [x] Require explicit `--confirm` authorization for write-enabled backfill execution.
- [x] Reject conflicting or duplicate CLI arguments.
- [x] Validate the database target before initializing the NestJS application context.
- [x] Preserve the `booking_system_showcase` database safety guard.
- [x] Report discovered, would-insert, would-update, skipped, and failed document counts.
- [x] Return a non-zero exit code when document inspection failures occur.
- [x] Close the NestJS application context after execution.

#### Regression Coverage and Verification

- [x] Test read-only transaction success, rollback, error handling, and client cleanup.
- [x] Test dry-run insert, update, skip, and per-document failure classification.
- [x] Test CLI argument validation, reporting, failure handling, and database-target protection.
- [x] Run the focused regression suites: 71 tests across 3 suites passed.
- [x] Run the backend TypeScript build successfully.
- [x] Run non-mutating ESLint against all 3 production implementation files with zero errors and warnings.
- [x] Verify tracked-diff whitespace and trailing whitespace across 7 feature files.

**Operational work intentionally outstanding:**

- [ ] Apply migration 007 to an explicitly selected application database.
- [ ] Execute the dry-run CLI against an explicitly authorized database target.
- [ ] Review dry-run classifications and failures before authorizing writes.
- [ ] Run the write-enabled backfill only after explicit authorization.
- [ ] Verify persisted event and venue embeddings and deployed semantic retrieval.

**Implementation constraints:**

- Dry-run verification is not evidence that a database migration or backfill has been executed.
- Do not run the write-enabled CLI or modify any database without explicit authorization of the intended target.
- Never reset, reseed, or modify `booking_system_showcase`.

**Scope:** Read-only transaction support, document-embedding inspection, backfill CLI safety, and focused regression verification. No database migration or operational backfill was executed as part of this milestone.
