# Visual and Functional QA

This document tracks application-wide visual and functional quality
assurance for the Event-Driven Booking System.

The purpose of this pass is to verify that the deployed application
behaves consistently across its supported viewports, themes, pages, and
UI states. It is not intended to certify every possible device or
browser configuration.

## QA Scope

### Supported configurations

Test the configurations the application actually supports:

-   **Viewports:** desktop, tablet, and mobile.
-   **Themes:** each theme exposed by the application. If the
    application supports only one theme, record that and do not treat an
    unsupported theme as a requirement.
-   **Pages:** Events, Venues, and Bookings.
-   **UI states:** populated/default, empty, loading, and error.

Screenshots of a UI state demonstrate its visual presentation. They do
not, by themselves, verify that the application transitions into and out
of that state correctly. Exercise the relevant interactions and network
responses during functional QA.

## 1. Visual QA

For each page and supported viewport/theme combination, inspect:

-   [ ] Layout, alignment, spacing, and content width are consistent.
-   [ ] Text is readable and wraps without clipping or awkward overflow.
-   [ ] Cards, buttons, inputs, filters, and navigation are visually
    consistent.
-   [ ] No unintended horizontal scrolling or clipped content occurs.
-   [ ] Interactive controls have clear hover, focus, active, and
    disabled states where applicable.
-   [ ] Empty, loading, and error states are legible and appropriately
    presented.
-   [ ] Colours, borders, muted text, and feedback messages remain
    readable in each supported theme.
-   [ ] Images and other media maintain their intended sizing and aspect
    ratios.

### Viewport coverage

-   [ ] Desktop layout checked.
-   [ ] Tablet layout checked.
-   [ ] Mobile layout checked.

## 2. Functional QA

### Events page

-   [ ] Event cards render the expected event information.
-   [ ] Search returns relevant results.
-   [ ] Search filters and sorting behave as expected.
-   [ ] Expanded search controls open, close, and retain or apply
    selections correctly.
-   [ ] Empty search results are handled gracefully.
-   [ ] Booking actions provide appropriate success and failure
    feedback.
-   [ ] Displayed availability and capacity information are consistent
    with the application response.

### Venues page

-   [ ] Venue cards render the expected venue information.
-   [ ] Venue filters behave as expected.
-   [ ] Filtering events by venue behaves as expected.
-   [ ] Empty results are handled gracefully.
-   [ ] Navigation from venue content to related event content works as
    expected.

### Bookings page

-   [ ] Booking history renders the expected booking information.
-   [ ] Confirmed and cancelled bookings are represented accurately.
-   [ ] Cancellation updates the booking status and the displayed UI
    appropriately.
-   [ ] Unavailable or invalid actions produce clear feedback.
-   [ ] Empty booking history is handled gracefully.

### Application-wide behavior

-   [ ] Navigation between Events, Venues, and Bookings works.
-   [ ] Direct navigation to supported routes works.
-   [ ] Refreshing a nested route does not produce an unexpected
    failure.
-   [ ] Loading indicators appear while relevant requests are pending.
-   [ ] API failures are handled without crashing the application.
-   [ ] Forms and controls prevent or communicate invalid submissions
    appropriately.
-   [ ] No unexpected browser-console errors occur during the tested
    workflows.
-   [ ] No critical or high-priority functional defects remain
    unresolved.

## 3. State-transition QA

Verify the behavior that leads into and out of each state, not just its
appearance.

-   [ ] Populated data transitions to the appropriate loading state
    during a refresh or request.
-   [ ] Successful requests display the expected populated content.
-   [ ] Requests returning no results display the appropriate empty
    state.
-   [ ] Failed requests display the appropriate error state and recovery
    guidance, where supported.
-   [ ] Retrying or repeating an action recovers correctly when the
    application supports recovery.
-   [ ] Changing search or filter criteria updates results and handles
    empty results correctly.

## 4. Test Matrix

Use this matrix to record coverage. Add rows if the application has
additional supported themes, browsers, or viewport configurations.

| Page / area                             | Viewport                | Theme                | Visual QA  | Functional QA | Notes |
|-----------------------------------------|-------------------------|----------------------|------------|---------------|-------|
| Events                                  | Desktop                 | Each supported theme | Not tested | Not tested    |       |
| Events                                  | Tablet                  | Each supported theme | Not tested | Not tested    |       |
| Events                                  | Mobile                  | Each supported theme | Not tested | Not tested    |       |
| Venues                                  | Desktop                 | Each supported theme | Not tested | Not tested    |       |
| Venues                                  | Tablet                  | Each supported theme | Not tested | Not tested    |       |
| Venues                                  | Mobile                  | Each supported theme | Not tested | Not tested    |       |
| Bookings                                | Desktop                 | Each supported theme | Not tested | Not tested    |       |
| Bookings                                | Tablet                  | Each supported theme | Not tested | Not tested    |       |
| Bookings                                | Mobile                  | Each supported theme | Not tested | Not tested    |       |
| Application-wide navigation and routing | Desktop, tablet, mobile | Each supported theme | Not tested | Not tested    |       |

Use `Pass`, `Fail`, `Blocked`, or `Not tested` when updating the matrix.
Do not mark a configuration as passed until it has actually been exercised.

## 5. Defect Tracking

Record any issue found during QA with enough detail to reproduce it.

| Field               | Details |
|---------------------|---------|
| Issue ID            |         |
| Page / feature      |         |
| Viewport and theme  |         |
| Steps to reproduce  |         |
| Expected result     |         |
| Actual result       |         |
| Severity            |         |
| Status / resolution |         |

Prioritize issues that prevent core workflows, expose incorrect booking
information, cause data-integrity problems, or make important controls
unusable. Cosmetic issues should still be recorded when they materially
affect usability or presentation.

## 6. Definition of Done

This QA milestone is complete when:

-   [ ] All three pages have been visually checked at desktop, tablet,
    and mobile widths supported by the application.
-   [ ] All themes supported by the application have been checked.
-   [ ] Populated, empty, loading, and error states have been visually
    and functionally verified.
-   [ ] The main Events, Venues, and Bookings workflows have been
    exercised successfully.
-   [ ] Navigation, direct routing, and nested-route refresh behavior
    have been verified.
-   [ ] API failure and recovery behavior has been checked where
    supported.
-   [ ] No critical or high-priority visual or functional defects remain
    unresolved.
-   [ ] Any remaining known limitations or lower-priority issues are
    documented.

Only check off items after completing the corresponding tests. Update
the project roadmap when the definition of done has been met.
