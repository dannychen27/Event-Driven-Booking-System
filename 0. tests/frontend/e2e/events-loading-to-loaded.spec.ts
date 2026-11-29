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

async function mockDelayedEventsApi(
  page: Page,
  eventsResponseGate: Promise<void>,
) {
  await page.route("http://localhost:3000/**", async (route: Route) => {
    const request = route.request();
    const url = new URL(request.url());
    const pathname = url.pathname;

    if (pathname === "/events" && request.method() === "GET") {
      // Keep the response pending until the test verifies the loading UI.
      await eventsResponseGate;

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

    await route.fulfill({
      status: 404,
      contentType: "application/json",
      body: JSON.stringify({ message: "Unexpected API request" }),
    });
  });
}

const viewports = [
  { name: "mobile", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
];

for (const viewport of viewports) {
  test(`transitions from loading skeletons to event cards at ${viewport.name} (${viewport.width}px)`, async ({
    page,
  }) => {
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    });

    let releaseEventsResponse!: () => void;

    const eventsResponseGate = new Promise<void>((resolve) => {
      releaseEventsResponse = resolve;
    });

    await mockDelayedEventsApi(page, eventsResponseGate);

    try {
      await page.goto("/events");

      // Verify the loading state before allowing the API response.
      await expect(page.locator(".events-page[aria-busy=true]")).toBeVisible();
      await expect(page.getByText("Loading events...")).toBeVisible();
      await expect(page.locator(".event-card-skeleton")).toHaveCount(3);
    } finally {
      // Always release the intercepted request, including when an assertion fails.
      releaseEventsResponse();
    }

    // Verify that the real content replaces the skeletons.
    await expect(page.locator(".event-card")).toHaveCount(2);
    await expect(page.locator(".event-card-skeleton")).toHaveCount(0);
    await expect(page.locator(".events-page[aria-busy=true]")).toHaveCount(0);

    await expect(
      page.getByRole("heading", {
        name: "Coffee & Careers Meetup",
      }),
    ).toBeVisible();

    await expect(
      page.getByRole("heading", {
        name: "Creative Writing Workshop",
      }),
    ).toBeVisible();

    // Check the loaded page and cards for horizontal overflow.
    const geometry = await page.evaluate(() => ({
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      bodyWidth: document.body.scrollWidth,
      cards: Array.from(document.querySelectorAll(".event-card")).map(
        (card) => {
          const rect = card.getBoundingClientRect();

          return {
            left: rect.left,
            right: rect.right,
            width: rect.width,
          };
        },
      ),
    }));

    expect(geometry.documentWidth).toBeLessThanOrEqual(
      geometry.viewportWidth + 1,
    );
    expect(geometry.bodyWidth).toBeLessThanOrEqual(
      geometry.viewportWidth + 1,
    );

    for (const card of geometry.cards) {
      expect(card.width).toBeGreaterThan(0);
      expect(card.left).toBeGreaterThanOrEqual(-1);
      expect(card.right).toBeLessThanOrEqual(
        geometry.viewportWidth + 1,
      );
    }
  });
}
