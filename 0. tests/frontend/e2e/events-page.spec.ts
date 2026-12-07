import { expect, test, type Page, type Route } from "@playwright/test";

const events = [
  {
    id: 201,
    name: "Coffee & Careers Meetup",
    description: "Connect with local technology professionals.",
    venue_id: 1,
    venue_name: "Moss Park Espresso",
    venue_address: "185 Queen Street East",
    image_url: null,
    start_time: "2026-12-05T15:00:00.000Z",
    end_time: "2026-12-05T17:00:00.000Z",
    capacity: 30,
    attendee_count: 12,
  },
  {
    id: 202,
    name: "Creative Writing Workshop",
    description: "Explore creative writing in a welcoming space.",
    venue_id: 2,
    venue_name: "Toronto Reference Library",
    venue_address: "789 Yonge Street",
    image_url: null,
    start_time: "2026-12-08T18:00:00.000Z",
    end_time: "2026-12-08T20:00:00.000Z",
    capacity: 20,
    attendee_count: 8,
  },
];

const venues = [
  {
    id: 1,
    name: "Moss Park Espresso",
    address: "185 Queen Street East",
    venue_type: "Cafe",
    image_url: null,
    amenities: [],
    accessibility_features: [],
    transit_info: "",
  },
  {
    id: 2,
    name: "Toronto Reference Library",
    address: "789 Yonge Street",
    venue_type: "Library",
    image_url: null,
    amenities: [],
    accessibility_features: [],
    transit_info: "",
  },
];

interface MockOptions {
  initialLoadFailures?: number;
  keywordSearchStatus?: number;
  keywordSearchEvents?: typeof events;
  naturalLanguageStatus?: number;
  naturalLanguageEvents?: typeof events;
}

async function mockEventsApi(
  page: Page,
  options: MockOptions = {},
) {
  let initialLoadFailures = options.initialLoadFailures ?? 0;

  await page.route("http://localhost:3000/**", async (route: Route) => {
    const request = route.request();
    const url = new URL(request.url());
    const pathname = url.pathname;

    if (pathname === "/events" && request.method() === "GET") {
      if (initialLoadFailures > 0) {
        initialLoadFailures -= 1;

        await route.fulfill({
          status: 500,
          contentType: "application/json",
          body: JSON.stringify({ message: "Events unavailable" }),
        });

        return;
      }

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(events),
      });

      return;
    }

    if (
      pathname === "/users/1/bookings" &&
      request.method() === "GET"
    ) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([]),
      });

      return;
    }

    if (pathname === "/venues" && request.method() === "GET") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(venues),
      });

      return;
    }

    if (
      pathname === "/events/search" &&
      request.method() === "GET"
    ) {
      await route.fulfill({
        status: options.keywordSearchStatus ?? 200,
        contentType: "application/json",
        body: JSON.stringify(
          options.keywordSearchEvents ?? [events[0]],
        ),
      });

      return;
    }

    if (
      pathname === "/events/natural-language-search" &&
      request.method() === "POST"
    ) {
      await route.fulfill({
        status: options.naturalLanguageStatus ?? 200,
        contentType: "application/json",
        body: JSON.stringify({
          status: "success",
          events: options.naturalLanguageEvents ?? [events[0]],
        }),
      });

      return;
    }

    await route.fulfill({
      status: 404,
      contentType: "application/json",
      body: JSON.stringify({ message: "Unexpected API request" }),
    });
  });
}

test("renders event cards and their metadata", async ({ page }) => {
  await mockEventsApi(page);
  await page.goto("/events");

  await expect(
    page.getByRole("heading", { name: "Events", exact: true }),
  ).toBeVisible();

  await expect(page.locator(".event-card")).toHaveCount(2);

  const coffeeCard = page
    .locator(".event-card")
    .filter({ hasText: "Coffee & Careers Meetup" });

  await expect(
    coffeeCard.getByText(
      "Connect with local technology professionals.",
    ),
  ).toBeVisible();

  await expect(
    coffeeCard.getByText("Moss Park Espresso"),
  ).toBeVisible();

  await expect(
    coffeeCard.getByText("185 Queen Street East"),
  ).toBeVisible();

  await expect(
    coffeeCard.getByText("12 / 30 attendees"),
  ).toBeVisible();

  await expect(
    coffeeCard.getByRole("button", { name: "Create Booking" }),
  ).toBeVisible();
});

test("applies keyword search only after submission", async ({ page }) => {
  await mockEventsApi(page);
  await page.goto("/events");

  await page.getByText("Keyword search", { exact: true }).click();

  const searchInput = page.getByLabel("Search events");

  await searchInput.fill("Coffee");

  // Typing alone must not change the displayed results.
  await expect(page.locator(".event-card")).toHaveCount(2);

  await page.getByRole("button", { name: "Search", exact: true }).click();

  await expect(page.locator(".event-card")).toHaveCount(1);

  await expect(
    page.getByRole("heading", {
      name: "Coffee & Careers Meetup",
    }),
  ).toBeVisible();

  await expect(
    page.getByRole("button", {
      name: "Remove Keyword filter: Coffee",
    }),
  ).toBeVisible();
});

test("shows an empty state when keyword search returns no events", async ({
  page,
}) => {
  await mockEventsApi(page, {
    keywordSearchEvents: [],
  });

  await page.goto("/events");

  await page.getByText("Keyword search", { exact: true }).click();
  await page.getByLabel("Search events").fill("Nonexistent event");
  await page.getByRole("button", { name: "Search", exact: true }).click();

  await expect(page.locator(".event-card")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "No matching events" })).toBeVisible();
  await expect(page.getByText("Try adjusting your search or filters.")).toBeVisible();

  await expect(
    page.getByRole("button", {
      name: "Remove Keyword filter: Nonexistent event",
    }),
  ).toBeVisible();
});

test("submits a natural-language search and displays its results", async ({
  page,
}) => {
  await mockEventsApi(page);
  let submittedBody: Record<string, unknown> | undefined;

  await page.route(
    "http://localhost:3000/events/natural-language-search",
    async (route) => {
      submittedBody = route.request().postDataJSON();

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          status: "success",
          events: [events[1]],
        }),
      });
    },
  );

  await page.goto("/events");

  await page.getByText("Search with AI", { exact: true }).click();

  await page
    .getByLabel("Describe events to search for")
    .fill("  Find a creative writing workshop  ");

  await page.getByRole("button", { name: "Ask AI" }).click();

  await expect(page.locator(".event-card")).toHaveCount(1);

  await expect(
    page.getByRole("heading", {
      name: "Creative Writing Workshop",
    }),
  ).toBeVisible();

  await expect.poll(() => submittedBody).toEqual({
    query: "Find a creative writing workshop",
  });
});

test("shows a natural-language search error without removing existing results", async ({
  page,
}) => {
  await mockEventsApi(page, {
    naturalLanguageStatus: 500,
  });

  await page.goto("/events");

  await expect(page.locator(".event-card")).toHaveCount(2);

  await page.getByText("Search with AI", { exact: true }).click();

  await page
    .getByLabel("Describe events to search for")
    .fill("Find a writing workshop");

  await page.getByRole("button", { name: "Ask AI" }).click();

  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.locator(".event-card")).toHaveCount(2);
});

test("applies calendar date filters to the last successful keyword search", async ({
  page,
}) => {
  await mockEventsApi(page);
  let searchRequestUrl = "";

  await page.route(
    "http://localhost:3000/events/search**",
    async (route) => {
      searchRequestUrl = route.request().url();

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([events[0]]),
      });
    },
  );

  await page.goto("/events");

  await page.getByText("Keyword search", { exact: true }).click();
  await page.getByLabel("Search events").fill("Coffee");
  await page.getByRole("button", { name: "Search", exact: true }).click();

  await expect(page.locator(".event-card")).toHaveCount(1);

  await page
    .getByText("Date & time filters", { exact: true })
    .click();

  await page.locator("#search-start-date").fill("2026-12-05");

  await page.getByRole("button", { name: "Apply filters" }).click();

  await expect.poll(() => searchRequestUrl).not.toBe("");

  const requestUrl = new URL(searchRequestUrl);
  const filters = JSON.parse(
    requestUrl.searchParams.get("filters") ?? "{}",
  );

  expect(requestUrl.searchParams.get("keyword")).toBe("Coffee");
  expect(filters.date).toEqual({
    state: "selected",
    value: {
      startDate: "2026-12-05",
      endDate: "2026-12-05",
    },
  });
});

test("filters displayed events by the selected venue", async ({ page }) => {
  await mockEventsApi(page);
  await page.goto("/events?venueId=2");

  await expect(
    page.getByRole("region", { name: "Selected venue filter" }),
  ).toContainText("Toronto Reference Library");

  await expect(page.locator(".event-card")).toHaveCount(1);

  await expect(
    page.getByRole("heading", {
      name: "Creative Writing Workshop",
    }),
  ).toBeVisible();

  await expect(
    page.getByRole("heading", {
      name: "Coffee & Careers Meetup",
    }),
  ).toHaveCount(0);

  await page.getByRole("button", { name: "Clear venue filter" }).click();

  await expect(page.locator(".event-card")).toHaveCount(2);
});

test("recovers from an initial event-loading failure when retry is selected", async ({
  page,
}) => {
  await mockEventsApi(page, {
    initialLoadFailures: 2,
  });

  await page.goto("/events");

  await expect(
    page.getByRole("heading", {
      name: "We couldn't load the events.",
    }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Try again" }).click();

  await expect(page.locator(".event-card")).toHaveCount(2);

  await expect(
    page.getByRole("heading", { name: "Events", exact: true }),
  ).toBeVisible();
});

test("toggles between light and dark themes", async ({ page }) => {
  await mockEventsApi(page);
  await page.goto("/events");

  const app = page.locator("#app");
  const toggle = page.getByRole("button", { name: "Switch to dark mode" });

  await expect(app).toHaveAttribute("data-theme", "light");
  await expect(toggle).toBeVisible();
  expect(await app.evaluate((el) => getComputedStyle(el).backgroundColor))
    .toBe("rgb(255, 255, 255)");

  await toggle.click();

  await expect(app).toHaveAttribute("data-theme", "dark");
  await expect(
    page.getByRole("button", { name: "Switch to light mode" }),
  ).toBeVisible();
  expect(await app.evaluate((el) => getComputedStyle(el).backgroundColor))
    .toBe("rgb(34, 34, 34)");

  await page.getByRole("button", { name: "Switch to light mode" }).click();

  await expect(app).toHaveAttribute("data-theme", "light");
});
