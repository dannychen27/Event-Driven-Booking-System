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
- [x] Validate structured model output and reject unexpected properties.
- [x] Reject malformed values and unsupported filter types.
- [x] Ensure model output cannot introduce arbitrary SQL or bypass backend validation.
- [ ] Ensure Gemini does not receive unnecessary database credentials, schema details, or privileged operational capabilities.
- [x] Verify database access remains restricted to backend-controlled, validated queries.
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

**Status:** Backend hold-management logic implemented; HTTP API, frontend workflow, and E2E coverage outstanding.

Implement a user-facing booking hold workflow using the existing backend hold-management logic. The current frontend booking modal offers a direct booking decision, but does not expose hold acquisition or the existing hold confirmation and cancellation operations.

#### Backend API

- [ ] Add an HTTP endpoint for acquiring a booking hold.
- [x] Reuse the existing `BookingsService.createHold()` implementation.
- [x] Preserve existing capacity, duplicate-hold, booking-conflict, and concurrency protections.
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

RAG and embeddings are tracked under the active AI Orchestration and RAG workstream in Section 2.1. This section covers additional optional enhancements beyond that workstream.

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
