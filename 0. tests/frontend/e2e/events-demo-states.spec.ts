import { expect, test, type Page } from "@playwright/test";

async function trackEventsRequests(
  page: Page,
) {
  let eventsRequests = 0;

  page.on("request", (request) => {
    const url = new URL(request.url());

    if (
      url.origin === "http://localhost:3000" &&
      url.pathname === "/events" &&
      request.method() === "GET"
    ) {
      eventsRequests += 1;
    }
  });

  return () => eventsRequests;
}

test("demoState=loading holds the loading skeleton without fetching events", async ({ page }) => {
  const getEventsRequests = await trackEventsRequests(page);

  await page.goto("/events?demoState=loading");

  await expect(page.locator(".events-page")).toHaveAttribute(
    "aria-busy",
    "true",
  );
  await expect(page.getByText("Loading events...")).toBeVisible();
  await expect(page.locator(".event-card-skeleton")).toHaveCount(3);

  expect(getEventsRequests()).toBe(0);
});

test("demoState=empty renders the empty state without fetching events", async ({ page }) => {
  const getEventsRequests = await trackEventsRequests(page);

  await page.goto("/events?demoState=empty");

  await expect(
    page.getByText("No upcoming events are available right now."),
  ).toBeVisible();

  await expect(
    page.getByText(
      "Your events are still available, but we couldn't check which ones you've booked.",
    ),
  ).toHaveCount(0);

  expect(getEventsRequests()).toBe(0);
});

test("demoState=error renders the full-page error without fetching events", async ({ page }) => {
  const getEventsRequests = await trackEventsRequests(page);

  await page.goto("/events?demoState=error");

  await expect(
    page.getByRole("heading", {
      name: "We couldn't load the events.",
    }),
  ).toBeVisible();

  await expect(
    page.getByRole("button", { name: "Try again" }),
  ).toBeVisible();

  expect(getEventsRequests()).toBe(0);
});
