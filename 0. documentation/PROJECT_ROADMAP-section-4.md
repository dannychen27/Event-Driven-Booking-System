## 4. Follow-up Work and Deferred Ideas

These ideas are generally deferred until a concrete need justifies revisiting them. Section 4.1 records completed regression coverage and outstanding follow-ups; it does not establish a new application-wide QA milestone.

### 4.1 Regression Coverage and Targeted Follow-up

**Status:** Core automated regression coverage implemented; remaining broad manual checks deferred unless a concrete issue warrants them.

The checks below document completed responsive and regression work, along with targeted follow-ups that may be revisited when a concrete issue or release requirement justifies them. They are not a requirement to conduct another application-wide QA pass.

Responsive behavior across supported screen sizes has been reviewed as part of the work recorded below. Any remaining checks are targeted follow-ups, not a separate application-wide validation milestone.

- [x] Verify Events, Venues, and Booking History layouts on mobile, tablet, laptop, and desktop.
- [ ] Check navigation, filters, forms, cards, and interactive controls at smaller widths.
- [x] Check text wrapping, spacing, alignment, and horizontal overflow.
- [ ] Confirm touch targets and interactions remain usable on mobile.
- [x] Verify responsive layouts in light and dark themes.
- [ ] Confirm card images, loading skeletons, and actions display correctly across viewport sizes.

#### Page-Level Regression Follow-ups

The unchecked items below are deferred and should be revisited only when a concrete issue or release requirement warrants them.

- [x] Review Events, Venues, and Booking History in populated states.
- [x] Review loading states.
- [ ] Review empty states.
- [ ] Review error states and recovery behavior.
- [ ] Verify navigation and interactions remain consistent.
- [x] Verify page layouts across supported viewport sizes.
- [x] Verify responsive search forms and calendar filters across tested viewport widths.

#### Automated Browser Regression Coverage

**Status:** Implemented; latest recorded full Playwright browser suite passing (73/73).

- [x] Add responsive loading-layout tests for Events (8/8), Venues (8/8), and Booking History (8/8).
- [x] Add Events page functional browser tests covering initial rendering, keyword search, empty results, natural-language search, search errors, calendar filtering, venue filtering, and retry recovery (8/8).
- [x] Add Venues page browser tests covering rendering, venue-type filtering, keyword and location search, filter clearing, empty results, and responsive layouts (7/7).
- [x] Add Booking History page browser tests covering booking metadata, timestamp-format switching, status filters, cancellation, and responsive layouts (5/5).
- [x] Add Events loading-to-loaded transition tests at mobile, tablet, and desktop widths, verifying skeleton removal, rendered event cards, and horizontal overflow (3/3).

**Events browser-testing milestones:**

| Milestone                     |    Result |
| ----------------------------- | --------: |
| Responsive loading layout     |       8/8 |
| Page functionality            |       8/8 |
| Loading-to-loaded transitions |       3/3 |
| **Total Events tests**        | **19/19** |

The latest recorded full Playwright browser suite: **73/73 tests passed**.

#### Responsive Viewports

The following table records representative viewport widths used during responsive development and verification. It is not a checklist for another application-wide manual testing pass.

| Device category | Viewport widths            |
| --------------- | -------------------------- |
| Mobile          | 320px, 375px, 390px, 480px |
| Tablet          | 768px, 1024px              |
| Desktop         | 1366px, 1920px             |

For the responsive Events page layout, additional focused manual verification has been completed at 375px, 430px, 520px, 600px, 768px, 900px, 1000px, 1001px, 1024px, 1152px, and 1280px. This includes checking the transition between the stacked layout and desktop sidebar at 1000px/1001px.

Additional intermediate widths were evaluated when a breakpoint or layout issue warranted closer inspection.

#### Reusable Error States and Recovery

**Status:** In Progress

Completed:

- [x] Implement reusable error-state components.
- [x] Support configurable headings, descriptions, illustrations, and retry actions.
- [x] Provide default and playful presentation variants.
- [x] Support light and dark themes.
- [x] Integrate error states into Events, Venues, and Booking History.
- [x] Add structured troubleshooting information where appropriate.
- [x] Add tests for ErrorState, EventsPage, and VenuesPage.
- [x] Test retry success, retry failure, and recovery behavior.
- [x] Preserve independent, compact booking-history status on the Events page.

Remaining:

- [ ] Replace overly technical error messages where appropriate.
- [ ] Verify retry and recovery after the API becomes available again.
- [ ] Verify loading-to-error transitions and recovery during a broader backend outage.

The booking-history endpoint's specific failure and recovery behavior has already been manually verified. Broader backend-outage behavior remains outstanding.

### 4.2 General Repository Polish

- [ ] Audit CSS usage of `!important`.
- [ ] Remove unnecessary overrides where safe.
- [ ] Keep cleanup scoped to areas with clear maintainability or presentation benefits.
- [ ] Avoid broad refactoring unrelated to current project goals.

#### Responsive Layout Architecture

**Status:** In Progress

- [ ] Reduce coupling between individual filter components and their parent flexbox/grid layouts.
- [x] Generalize responsive media queries around available space and broad layout transitions rather than component-specific viewport exceptions.
- [x] Review intrinsic sizing, minimum widths, wrapping, and overflow behaviour across the Date/Time filter.
- [x] Remove redundant or conflicting responsive declarations where appropriate.
- [x] Verify that responsive changes preserve existing functionality, accessibility, and visual behaviour across viewport sizes.

#### CSS Source-Order Reorganization

**Status:** Planned

- [ ] Reorganize CSS rules chronologically according to their appearance in their respective source files.
- [ ] Preserve selector specificity, cascade behaviour, media-query behaviour, and existing styling.
- [ ] Keep this reorganization separate from responsive layout changes.
- [ ] Run production builds and relevant frontend tests after reorganization.

### 4.3 Accessibility Improvements

- [ ] Review keyboard-only navigation across Events, Venues, and My Bookings.
- [ ] Verify interactive controls have accessible labels and descriptions.
- [ ] Verify visible focus indicators and logical focus movement for interactive controls.
- [ ] Verify keyboard operation of the keyword search, AI search, and date/time filter disclosures, including usable focus after expanding and collapsing each disclosure.
- [ ] Review color contrast in light and dark themes.
- [ ] Verify screen-reader announcements and expanded-state semantics for interactive controls, loading states, errors, and status messages.

### 4.4 Angular Frontend Migration

**Status:** Deferred

Explore an Angular frontend as a separate implementation while preserving the existing React application.

**Branch:** `feature/angular-frontend`

#### Scope

- Create the Angular implementation on a separate branch from `main`.
- Keep the existing React frontend intact on `main`.
- Reuse the existing NestJS backend, PostgreSQL database, and Gemini integration.
- Reuse the existing API contracts and database schema.
- Adapt backend functionality only when the Angular implementation reveals a genuine API requirement.

#### Implementation

- [ ] Create `feature/angular-frontend` from the current `main` branch.
- [ ] Set up Angular and its development/build configuration.
- [ ] Recreate the main application layout and navigation.
- [ ] Implement Events, Venues, and Booking History pages.
- [ ] Integrate existing backend endpoints.
- [ ] Recreate search, filtering, and calendar interactions.
- [ ] Recreate booking creation, confirmation, and cancellation flows.
- [ ] Recreate loading, empty, and error states.
- [ ] Implement responsive layouts and light/dark themes.
- [ ] Adapt browser-based E2E tests where they depend on React-specific implementation details.
- [ ] Run the existing backend and database test suites without unnecessary changes.
- [ ] Document the Angular implementation and its differences from React.

#### Definition of Done

- Angular frontend builds and runs independently.
- Existing backend functionality is reused.
- Core user workflows work against the existing API.
- Existing React implementation remains intact.
- Backend and database regression tests continue to pass.
- Angular-specific E2E coverage is added where appropriate.

#### Constraints

- Do not rewrite the NestJS backend.
- Do not duplicate backend business logic in Angular.
- Preserve existing database schema and API contracts unless a concrete requirement justifies a change.
- Keep the React implementation available and functional.
- Do not rewrite backend-only tests merely to accommodate a frontend migration.

### 4.5 Code Coverage Improvements

**Status:** Planned

Improve meaningful automated test coverage across the four test categories. Track each category independently.

#### Frontend Coverage

- [ ] Review frontend coverage reports and identify meaningful gaps.
- [ ] Add tests for uncovered components, UI states, error handling, and edge cases.

#### Backend Coverage

- [ ] Review backend coverage reports and identify meaningful gaps.
- [ ] Add tests for uncovered services, validation paths, error handling, and business logic.

#### Integration Test Coverage

- [ ] Review integration test coverage and identify insufficiently tested interactions between backend services and PostgreSQL.
- [ ] Add integration tests for important database operations, transactions, constraints, and failure scenarios.

#### End-to-End Test Coverage

- [ ] Review remaining browser E2E gaps in critical application workflows beyond existing Events, Venues, and Booking History regression coverage.

Prioritize meaningful behavioural coverage rather than pursuing an arbitrary percentage target. Keep the four test categories independently tracked and report their coverage separately.

### 4.6 Dependency Update Review and Vulnerability Monitoring

**Priority:** Medium

**Status:** In Progress

Continue reviewing automated dependency updates and monitoring unresolved development-dependency vulnerabilities.

- [ ] Inspect dependency and lockfile changes in Dependabot pull requests before accepting updates.
- [ ] Run relevant unit, browser, E2E, and integration tests after accepted dependency updates.
- [ ] Monitor remaining moderate-severity development-dependency vulnerabilities.
- [ ] Revisit deferred upgrades when compatible fixes become available.

**Security requirement:** Never use `npm audit fix --force` to bypass breaking changes. Review dependency changes and test them before acceptance.

### 4.7 Authentication and Authorization

**Priority:** Critical — required before supporting multiple real users.

**Status:** Planned — implementation has not started.

Implement authentication and server-side authorization so users can access and modify only resources they are permitted to use.

**Implementation**

- [ ] Implement authentication and secure session/token management.
- [ ] Implement server-side authorization for user-owned resources.
- [ ] Restrict booking-history access to the authenticated user.
- [ ] Authorize booking and hold creation, confirmation, cancellation, deletion, and modification against the authenticated user's identity.
- [ ] Validate resource ownership across every user-specific API endpoint.
- [ ] Prevent users from confirming, cancelling, or modifying bookings and holds belonging to other users.
- [ ] Add regression tests for unauthenticated access to protected endpoints, unauthorized cross-user access, and privilege escalation attempts.

**Security requirement:** Never treat a client-supplied `user_id` as proof of identity or resource ownership. Derive the authenticated user's identity from the verified session or token.

### 4.8 Advanced Production Booking Smoke Tests

**Priority:** Low
**Status:** Deferred

Explore an automated production-like booking lifecycle smoke-test suite.

- [ ] Verify booking creation and cancellation using dedicated test fixtures.
- [ ] Verify booking hold creation and confirmation.
- [ ] Verify idempotency and capacity restoration.
- [ ] Ensure test data is isolated from showcase bookings.
- [ ] Implement reliable cleanup and safeguards against unintended production mutations.
- [ ] Prefer a dedicated staging environment with an isolated PostgreSQL database.
- [ ] Require explicit opt-in before running any mutation tests.
