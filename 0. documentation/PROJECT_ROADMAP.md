# Event-Driven Booking System — Project Roadmap

This document is the source of truth for project milestones, planned improvements, deferred work, and important technical decisions.

Update it when significant work is completed, merged, approved, or deliberately deferred.

## 1. Roadmap Overview

### 1.1 Current Milestone: Portfolio Showcase Readiness

Focus on completing the user-facing experience and preparing a convincing, reliable demonstration of the booking system.

### 1.2 Next Milestones

#### Strategic Development Priorities

The next major stage of development will focus on expanding the booking system's AI capabilities, production infrastructure, and multi-user functionality.

The following initiatives are prioritized by their expected engineering skill development and contribution to the project's capabilities.

#### Priority 1 — AI Orchestration and Retrieval-Augmented Generation

**Goal:** Build a tested, grounded AI-assisted event discovery workflow that extends the existing Gemini-powered search with retrieval, orchestration, and reliable tool use.

- [ ] Learn and evaluate LangChain for LLM application development.
- [ ] Explore LangGraph for stateful AI workflows and conditional orchestration.
- [ ] Extend natural-language event discovery with tool calling and structured retrieval.
- [ ] Explore RAG over event descriptions, venue information, and booking policies.
- [ ] Implement relevance ranking and grounded response generation.
- [ ] Develop automated evaluation for retrieval quality, answer grounding, and workflow reliability.
- [ ] Integrate the resulting AI workflows into the existing NestJS backend with appropriate validation, rate limiting, error handling, and observability.

#### Priority 2 — Infrastructure and Distributed Systems

**Goal:** Develop the skills and infrastructure required to package, deploy, operate, and scale the application.

- [ ] Containerize the frontend and backend using Docker.
- [ ] Develop production-oriented multi-stage Docker builds.
- [ ] Deploy and manage application workloads using Kubernetes.
- [ ] Explore service discovery, networking, health checks, resource management, and scaling.
- [ ] Provision infrastructure declaratively using Terraform.
- [ ] Develop deployment, configuration, and environment-management workflows.
- [ ] Improve operational observability and deployment reliability.

#### Priority 3 — Authentication and Authorization

**Goal:** Evolve the booking system into a secure multi-user application with authenticated identities and server-enforced resource ownership.

- [ ] Implement user registration and authentication.
- [ ] Implement secure session or token management.
- [ ] Introduce server-side authorization and resource ownership checks.
- [ ] Restrict booking history and booking operations to authorized users.
- [ ] Add user-specific booking and account-management functionality.
- [ ] Add regression tests for unauthenticated access, cross-user access, and privilege escalation.

#### Proposed Development Workstreams and Branches

Use independent branches to organize strategic initiatives and supporting engineering work. These names are proposed starting points; create each branch when its corresponding work begins rather than preemptively.

**Strategic Development Priorities**

| Priority | Workstream                             | Scope                                                                                                                 | Proposed Branch         |
|----------|----------------------------------------|-----------------------------------------------------------------------------------------------------------------------|-------------------------|
| 1        | AI Orchestration and RAG               | LangChain, LangGraph, tool calling, structured retrieval, RAG, relevance ranking, grounded generation, and evaluation | `feat/ai-orchestration` |
| 2        | Infrastructure and Distributed Systems | Docker, Kubernetes, Terraform, deployment workflows, service discovery, and observability                             | `feat/infrastructure`   |
| 3        | Authentication and Authorization       | Registration, authentication, session/token management, server-side authorization, and resource ownership             | `feat/authentication`   |

**Supporting Engineering Workstreams**

| Workstream               | Scope                                                                                          | Proposed Branch              |
|--------------------------|------------------------------------------------------------------------------------------------|------------------------------|
| Dependency Maintenance   | Dependabot updates, dependency upgrades, and compatibility review                              | `chore/dependabot-updates`   |
| Codebase Maintainability | Refactoring, reducing duplication, and simplifying existing architecture                       | `refactor/codebase-cleanup`  |
| CI Improvements          | CI workflows, status badges, and automated reporting                                           | `chore/ci-improvements`      |
| Test Coverage            | Backend, frontend, integration, and end-to-end coverage improvements                           | `test/coverage-improvements` |
| Accessibility            | Keyboard navigation, screen-reader support, focus management, and accessible interactions      | `feat/accessibility`         |
| Portfolio Readiness      | Concrete presentation improvements, usability refinements, and production smoke-test follow-up | `test/portfolio-readiness`   |

These workstreams are organizational boundaries, not additional implementation commitments. Track their actual outstanding tasks in the corresponding sections of this roadmap.

#### Supporting Engineering Work

Supporting work—including dependency maintenance, codebase refactoring, CI improvements, test coverage, accessibility, and quality assurance—will proceed alongside the strategic initiatives as needed. Track implementation tasks and outstanding work in their respective sections of this roadmap.

**Prioritization principle:** Pursue the major initiatives in the order listed above. Schedule supporting engineering work according to its impact on code quality, reliability, security, and development velocity.

---

## 2. Active Milestones

No active implementation milestones are currently tracked. Strategic development priorities are outlined in Section 1.2; optional and deferred work remains in Sections 3 and 4.

Completed milestones and their implementation records are preserved in Section 5.

Do not introduce additional features or redesign completed interfaces merely to clear roadmap checkboxes. Prefer focused verification and evidence-based fixes.

## 3. Optional Improvements

These improvements are useful follow-up work but are not prerequisites for completing the current portfolio showcase milestone unless explicitly moved into an active milestone.

### 3.1 README CI Badges

**Status:** Not Started

- [ ] Add a badge for the main CI test workflow.
- [ ] Add a badge for database safety tests.
- [ ] Add a badge for PostgreSQL integration tests.
- [ ] Add a badge for end-to-end tests.
- [ ] Verify each badge points to the correct workflow.
- [ ] Only add badges for reliable workflows that are actively maintained.
- [ ] Keep badge status and README documentation synchronized with CI.

### 3.2 AI Search Correctness and Provider Error Handling

**Status:** Core evaluation complete; optional improvements deferred.

Improve the reliability of Gemini-powered natural-language event search.

**Completed evaluation (December 3, 2026):**
- [x] Build a 50-case regression benchmark covering structured output, temporal interpretation, and semantic intent.
- [x] Create an independent 35-query holdout suite.
- [x] Verify all 35 holdout queries produce schema-valid output.
- [x] Verify all 14 objectively scored holdout cases pass structural, temporal, and date-resolution checks.
- [x] Refine relative-year interpretation and add focused prompt regression assertions.

**Optional follow-up:**
- [ ] Expand temporal edge-case coverage, including daylight-saving transitions and less common date expressions.
- [ ] Improve missing API-key messaging and normalize unexpected provider errors.
- [ ] Add deeper tests for ambiguity, invalid model output, provider failures, timeouts, and zero-result searches.

### 3.3 AI Search Observability

**Status:** Deferred — revisit if production usage demonstrates a need for deeper AI-specific diagnostics.

Extend existing structured backend logging to provide useful diagnostics for natural-language search without exposing sensitive information.

- [ ] Log incoming natural-language search requests.
- [ ] Capture Gemini's raw response where safe and appropriate.
- [ ] Log parsed and validated search filters.
- [ ] Record validation outcomes and parsing failures.
- [ ] Record provider errors and timeout events.
- [ ] Measure model latency and overall request duration.
- [ ] Correlate AI search logs using the existing request ID.
- [ ] Avoid logging sensitive user information or unnecessary raw data.
- [ ] Distinguish invalid model output, provider failures, timeouts, and successful searches returning zero results.
- [ ] Reuse the existing structured logger rather than introducing a separate logging system.

#### Operational Metrics and Reporting

- [ ] Evaluate whether production usage justifies an aggregated AI search operational metrics view.
- [ ] If justified, report provider latency, provider errors and timeouts, parsing and validation failures, and successful searches returning zero results.
- [ ] Reuse existing structured logs and request IDs rather than introducing a separate logging system.
- [ ] Avoid unnecessary raw query retention or exposure of sensitive information.

### 3.4 AI Search Security Improvements

**Status:** Partially implemented; additional prompt-injection testing deferred.

Review the natural-language search pipeline for prompt-injection and malformed-output risks.

Structured output validation, rejection of unsupported properties, and backend-controlled database queries are already implemented. Remaining security improvements are optional follow-up work.

- [ ] Add prompt-injection tests using XML-formatted input and instruction-override attempts.
- [ ] Review system instructions and ensure the model's role and scope are explicit.
- [ ] Validate structured model output and reject unexpected properties.
- [ ] Reject malformed values and unsupported filter types.
- [ ] Ensure model output cannot introduce arbitrary SQL or bypass backend validation.
- [ ] Ensure Gemini does not receive unnecessary database credentials, schema details, or privileged operational capabilities.
- [ ] Verify database access remains restricted to backend-controlled, validated queries.
- [ ] Treat prompt instructions as guidance, not as a security boundary.

### 3.5 Deferred UI and Discovery Enhancements

**Priority:** Low

**Status:** Deferred — revisit only after the public demonstration is dependable, or when actual usability evidence establishes a need.

Keep potential improvements visible without allowing incremental polish or speculative features to delay the portfolio deliverable.

#### Results Discovery

- [ ] Investigate relevant venue sorting options.
- [ ] Evaluate pagination for Events and Venues.
- [ ] Inspect existing API response behavior before deciding between client-side and server-side pagination.
- [ ] Preserve existing search, filtering, calendar, and AI-search functionality if pagination is introduced.

#### Optional Presentation Improvements

- [ ] Review whether VenueCard should display additional details.
- [ ] Consider further card, filter, and layout polish only when a concrete usability problem exists.
- [ ] Revisit minor content-consistency improvements not identified as demo blockers.

#### Deferred Scope

- Venue sorting is not implemented.
- AI-powered venue search is not implemented.
- Pagination has not been established as necessary.
- Do not introduce new functionality merely to clear these roadmap items.
- Do not rework already-verified card layouts without a specific defect or usability justification.

#### Booking Success Presentation

- [ ] Improve the inline booking-success message with a visually distinct success treatment and checkmark.
- [ ] Ensure sufficient text/background contrast in light and dark themes.
- [ ] Preserve existing booking messages and behavior.
- [ ] Verify success feedback at desktop and mobile widths.

#### Optional Attendance-Count Animation

- [ ] Evaluate a reusable odometer-style attendance-count animation.
- [ ] Animate only after a successful booking and confirmation of the updated attendance count.
- [ ] Use restrained timing and motion, with a brief success highlight when the count settles.
- [ ] Do not animate initial page loads, ordinary refreshes, or failed booking attempts.
- [ ] Respect the user's reduced-motion preference.
- [ ] Add tests for animation trigger conditions and the final displayed count.

### 3.6 Booking Hold Workflow

**Status:** Planned

Implement a user-facing booking hold workflow using the existing backend hold-management logic. The current frontend booking modal offers a direct booking decision, but does not expose hold acquisition or the existing hold confirmation and cancellation operations.

#### Backend API

- [ ] Add an HTTP endpoint for acquiring a booking hold.
- [ ] Reuse the existing `BookingsService.createHold()` implementation.
- [ ] Preserve existing capacity, duplicate-hold, booking-conflict, and concurrency protections.
- [ ] Return the hold expiration timestamp to the frontend.
- [ ] Review request validation and error responses for hold-related endpoints.

#### Frontend Booking Workflow

- [ ] Evaluate and implement a hold-based booking flow in the existing booking modal.
- [ ] Allow users to acquire a temporary hold before confirming a booking.
- [ ] Display the hold expiration time and remaining time where appropriate.
- [ ] Allow users to explicitly confirm or cancel an active hold.
- [ ] Handle expired holds and communicate when the user must restart the booking process.
- [ ] Keep the displayed booking status consistent with backend state.
- [ ] Preserve the existing direct-booking behavior where appropriate, or deliberately replace it with the hold-based workflow.

#### End-to-End Verification

- [ ] Add E2E coverage for acquiring a hold through the HTTP API.
- [ ] Verify explicit hold cancellation.
- [ ] Verify expiration and capacity release after inactivity.
- [ ] Verify successful confirmation creates a booking.
- [ ] Verify confirmation after expiration is rejected.
- [ ] Verify another user cannot confirm or cancel someone else's hold.
- [ ] Verify capacity and conflicting-booking constraints remain enforced.
- [ ] Use deterministic expiration setup rather than waiting for the full hold duration.
- [ ] Run the complete E2E, integration, and database-safety test suites.

**Implementation constraint:** Complete the actual API and frontend workflow before treating hold E2E coverage as a standalone deliverable. Reuse existing service logic and tests rather than duplicating business rules.

#### End-to-End Test Coverage

- [ ] Add booking-hold E2E tests covering acquisition, explicit cancellation, expiration and capacity release after inactivity, confirmation into a booking, and rejection of confirmation after expiration.

### 3.7 Stripe Payments and Saved Payment Methods

**Status:** Deferred

Explore payment support for paid events using Stripe. This should be a separate enhancement after the core booking and hold workflows are reliable.

#### Payment Processing

- [ ] Evaluate Stripe Checkout versus PaymentIntents for the intended booking experience.
- [ ] Design how paid events differ from free events.
- [ ] Integrate payment confirmation with the booking lifecycle.
- [ ] Ensure a booking is not marked as paid or confirmed solely because the frontend reports payment success.
- [ ] Handle asynchronous payment results and Stripe webhook events.
- [ ] Make payment processing idempotent and resilient to retries.
- [ ] Define how payment failures, abandoned checkouts, and expired booking holds are handled.
- [ ] Evaluate refund and cancellation behavior.

#### Saved Payment Methods

- [ ] Evaluate allowing users to save payment methods for future bookings.
- [ ] Use Stripe-supported customer and payment-method management.
- [ ] Allow users to view and remove saved payment methods where appropriate.
- [ ] Keep payment credentials and sensitive card data within Stripe's supported payment flows.

#### Security and Testing

- [ ] Keep Stripe secret keys and privileged operations on the backend.
- [ ] Verify webhook signatures.
- [ ] Avoid storing raw card details in the application database.
- [ ] Add backend tests for payment creation, confirmation, failures, and duplicate webhook delivery.
- [ ] Add integration and E2E coverage for paid and free booking workflows.
- [ ] Document required Stripe configuration and environment variables.
- [ ] Verify the application continues to support free events without requiring payment.

**Implementation constraints:**
- Do not introduce payment processing merely for résumé keywords.
- Keep free-event booking behavior intact.
- Use Stripe-hosted or Stripe-approved payment collection rather than handling raw card details.
- Coordinate payment authorization and confirmation with booking-hold expiration and capacity protections.

#### Navigation and Interaction Enhancements

##### Navigation Bar Styling

**Status:** Optional

Evaluate improvements to the navigation bar's visual presentation and layout.

- [ ] Review navigation alignment and spacing.
- [ ] Evaluate centering navigation links within the available layout.
- [ ] Improve visual hierarchy between branding, navigation links, and account actions.
- [ ] Ensure the navigation remains balanced across desktop and mobile.
- [ ] Preserve existing navigation behavior and responsive layouts.

##### Sticky Navigation

- [ ] Evaluate whether a sticky navigation bar improves usability.
- [ ] Verify it does not consume excessive space on mobile.
- [ ] Check scrolling and anchor-navigation behavior.

##### Collapsible Card Evaluation

- [ ] Evaluate whether long card content should be collapsible.
- [ ] Preserve access to important information without unnecessary interaction.
- [ ] Verify behavior on mobile and desktop.

### 3.8 Optional Event and Venue Features

**Status:** Deferred

Revisit these features only when they provide meaningful value to event discovery or the booking workflow.

#### Pricing and Ratings

- [ ] Evaluate adding venue pricing information.
- [ ] Evaluate adding ratings and reviews.
- [ ] Determine whether pricing and ratings materially improve event or venue selection.
- [ ] Use only accurate, sourced pricing and rating information; do not display placeholders or misleading values.

#### Capacity and Attendance Filters

- [ ] Evaluate filtering events by remaining bookable capacity.
- [ ] Evaluate filtering events by confirmed attendee count.
- [ ] Define how active booking holds affect remaining-capacity calculations, consistent with booking constraints.
- [ ] Verify capacity and attendance filters use consistent definitions and do not imply availability that cannot be booked.

### 3.9 Optional Seasonal Themes

**Status:** Optional

Explore whether seasonal visual themes provide meaningful presentation value.

- Spring 🌸
- Summer ☀️
- Autumn 🍂
- Winter ❄️

- [ ] Evaluate whether seasonal themes add meaningful value to the application.
- [ ] Ensure each theme preserves readability and accessibility.
- [ ] Preserve existing light/dark theme behavior and user preferences.

### 3.10 User Settings and Localization

**Status:** Deferred

Explore a centralized settings experience for user-configurable preferences and application language support.

#### User Preferences

- [ ] Evaluate which preferences provide meaningful user value.
- [ ] Design a centralized settings interface for relevant preferences.
- [ ] Support preferred timezone and date/time display preferences.
- [ ] Allow users to manage light/dark theme and relevant accessibility preferences.
- [ ] Persist preferences appropriately and apply them consistently across the application.
- [ ] Keep sensible defaults and prefer local persistence unless cross-device synchronization is justified.

#### Localization

- [ ] Evaluate support for additional application languages.
- [ ] Separate user-facing strings from application logic.
- [ ] Implement language selection and apply the selected language consistently.
- [ ] Review translated dates, times, and status labels.
- [ ] Validate AI-generated translations before displaying them to users.

**Constraints:**
- Avoid settings that do not meaningfully improve the user experience.
- Avoid unnecessary backend complexity for preferences that can be stored locally.
- Preserve sensible defaults when a preference has not been configured.

### 3.11 Event and AI Search Usage Analytics

**Status:** Optional

Evaluate aggregate analytics only when they support a clear event-discovery or administrative use case.

#### Event and Booking Analytics

- [ ] Explore useful aggregate statistics for events and bookings.
- [ ] Evaluate trends in attendance and booking activity.
- [ ] Identify whether analytics improve event discovery or administrative workflows.

#### AI Search Usage Analytics

- [ ] Define useful usage metrics and their intended audience.
- [ ] Evaluate aggregate search request volume and result counts.
- [ ] Consider common search filters and date expressions without unnecessarily retaining raw queries.
- [ ] Establish privacy-safe data collection and retention.
- [ ] Evaluate whether an administrative dashboard is justified by actual usage.

**Constraints:**
- Keep product usage analytics distinct from provider latency, error rates, and other operational observability.
- Avoid collecting unnecessary user query data.
- Do not introduce analytics without a clear user-facing or operational purpose.

### 3.12 Optional AI Search Enhancements

**Status:** Optional

Revisit these enhancements only when existing AI search behavior and its operational requirements justify additional complexity.

- [ ] Evaluate retrieval-augmented generation (RAG) and embeddings for richer event discovery.
- [ ] Evaluate Gemini function calling or tool use for more structured search workflows.
- [ ] Evaluate search-result caching to reduce repeated provider requests.
- [ ] Consider expanded evaluation tooling and reporting beyond existing regression benchmarks.

**Constraints:**
- Define the specific search limitation each enhancement is intended to address.
- Preserve existing search correctness, validation, and privacy requirements.
- Avoid introducing additional infrastructure without a demonstrated benefit.

### 3.13 Optional Waitlist Management

**Status:** Optional

Explore allowing users to join a waitlist when an event reaches capacity. Waitlist functionality should build on the existing booking lifecycle while remaining separate from confirmed bookings.

#### Waitlist Enrollment and Ordering

- [ ] Allow users to join a waitlist when an event has reached capacity.
- [ ] Store waitlist entries separately from confirmed bookings.
- [ ] Implement FIFO ordering so the earliest eligible waitlist entry receives the first available spot.
- [ ] Define waitlist entry states, including `waitlisted`, `offered`, `accepted`, `declined`, and `expired`.
- [ ] Ensure accepting an offer creates a normal confirmed booking rather than treating the waitlist entry itself as a booking.
- [ ] Prevent users from creating duplicate active waitlist entries for the same event.
- [ ] Define how users can leave a waitlist.

#### Waitlist Promotion and Invitations

- [ ] Automatically offer available spots after confirmed bookings are cancelled.
- [ ] Allow attendees to accept or decline an available-spot invitation.
- [ ] Add an expiration period for invitations and offer expired spots to the next eligible attendee.
- [ ] Ensure waitlist promotion is concurrency-safe and cannot exceed event capacity.
- [ ] Handle increased event capacity by offering newly available spots to waitlisted attendees.
- [ ] Define how waitlists behave when an event is cancelled or its details change.
- [ ] Provide appropriate waitlist status and management interfaces for attendees and event creators.

#### Implementation Considerations

- Keep waitlist entries separate from booking records; joining a waitlist must not count as a confirmed booking.
- Preserve existing booking cancellation, capacity, and idempotency guarantees.
- Use database transactions and appropriate row locking when promoting waitlisted attendees.
- Ensure multiple simultaneous cancellations or capacity changes cannot generate duplicate offers or overbook an event.
- Consider notifications for invitations, expirations, event changes, and waitlist position updates.

#### Suggested Implementation Order

1. [ ] Implement waitlist persistence, enrollment, and FIFO ordering.
2. [ ] Implement automatic promotion after confirmed booking cancellations.
3. [ ] Add invitation acceptance, expiration, and concurrency protection.
4. [ ] Integrate capacity increases with waitlist promotion.
5. [ ] Define behavior for event cancellations and important event changes.
6. [ ] Complete attendee and event-creator interfaces, notifications, and regression testing.

### 3.14 Optional Event Management and Editing

**Status:** Optional — authentication and organizer authorization are prerequisites.

Allow event creators to manage their own published events while preserving existing booking and data-integrity guarantees.

#### Event Management and Editing

- [ ] Allow event creators to edit their own published events.
- [ ] Add an Edit Event interface for updating event information.
- [ ] Support editing event titles, descriptions, prices, venues, dates, times, images, and capacity.
- [ ] Enforce event ownership and authorization in the backend, not just the frontend.
- [ ] Validate event updates and preserve existing data integrity constraints.
- [ ] Prevent capacity from being reduced below the number of currently confirmed bookings.
- [ ] Preserve existing bookings when event details are edited.
- [ ] Consider how attendees should be informed when important event details change.
- [ ] Handle concurrent event edits without silently overwriting another organizer's changes.

#### Suggested Implementation Order

1. [ ] Implement event editing, ownership authorization, and validation.
2. [ ] Add capacity-update safeguards and concurrent-edit protection.

## 4. Follow-up Work and Deferred Ideas

These ideas are generally deferred until the core application and portfolio demonstration are complete. Section 4.1 is an active quality-assurance workstream supporting portfolio readiness. Other items should be revisited as priorities allow.

### 4.1 Portfolio Quality Assurance

**Status:** In Progress

Complete a final visual and functional review of the application across supported devices, themes, and application states.

Verify that the application's existing responsive layouts behave correctly across supported screen sizes. This is application-wide validation, separate from the responsive card implementation tracked in Section 2.1.

- [x] Verify Events, Venues, and Booking History layouts on mobile, tablet, laptop, and desktop.
- [ ] Check navigation, filters, forms, cards, and interactive controls at smaller widths.
- [x] Check text wrapping, spacing, alignment, and horizontal overflow.
- [ ] Confirm touch targets and interactions remain usable on mobile.
- [x] Verify responsive layouts in light and dark themes.
- [ ] Confirm card images, loading skeletons, and actions display correctly across viewport sizes.

#### Page-Level QA

- [x] Review Events, Venues, and Booking History in populated states.
- [x] Review loading states.
- [ ] Review empty states.
- [ ] Review error states and recovery behavior.
- [ ] Verify navigation and interactions remain consistent.
- [x] Verify page layouts across supported viewport sizes.
- [x] Verify responsive search forms and calendar filters across tested viewport widths.

#### Automated Browser Regression Coverage

**Status:** Implemented; full Playwright browser suite passing (61/61).

- [x] Add responsive loading-layout tests for Events (8/8), Venues (8/8), and Booking History (8/8).
- [x] Add Events page functional browser tests covering initial rendering, keyword search, empty results, natural-language search, search errors, calendar filtering, venue filtering, and retry recovery (8/8).
- [x] Add Venues page browser tests covering rendering, venue-type filtering, keyword and location search, filter clearing, empty results, and responsive layouts (7/7).
- [x] Add Booking History page browser tests covering booking metadata, timestamp-format switching, status filters, cancellation, and responsive layouts (5/5).
- [x] Add Events loading-to-loaded transition tests at mobile, tablet, and desktop widths, verifying skeleton removal, rendered event cards, and horizontal overflow (3/3).

**Events browser-testing milestones:**

| Milestone | Result |
|---|---:|
| Responsive loading layout | 8/8 |
| Page functionality | 8/8 |
| Loading-to-loaded transitions | 3/3 |
| **Total Events tests** | **19/19** |

The complete Playwright browser suite was rerun after adding these specs: **61/61 tests passed** using 3 workers.

#### Responsive Viewports

Use the following representative viewport sizes for application-wide manual browser testing:

| Device category | Viewport widths |
|---|---|
| Mobile | 320px, 375px, 390px, 480px |
| Tablet | 768px, 1024px |
| Desktop | 1366px, 1920px |

For the responsive Events page layout, additional focused manual verification has been completed at 375px, 430px, 520px, 600px, 768px, 900px, 1000px, 1001px, 1024px, 1152px, and 1280px. This includes checking the transition between the stacked layout and desktop sidebar at 1000px/1001px.

Test additional intermediate widths when a breakpoint or layout issue warrants it.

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

**Status:** Complete — all 58 Section 2.1 acceptance criteria have been verified.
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

#### AI Search Observability

The centralized test suites currently pass: 501 backend tests across 40 suites, 324 frontend tests across 40 files, 61 Playwright browser tests, 17 E2E tests, and 62 integration tests. Backend statement coverage is 91.89%, and frontend statement coverage is 95.02%.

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

| Dependency tree | Full audit | Production-only audit |
|---|---:|---:|
| Root | 0 | 0 |
| Frontend | 0 | 0 |
| Backend | 19 moderate | 0 |
| **Total** | **19 moderate** | **0** |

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

### Local development data-loading verification (2026-11-29)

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

---

**Last Updated:** December 8, 2026
