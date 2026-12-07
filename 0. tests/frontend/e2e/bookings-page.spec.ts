import { expect, test } from "@playwright/test";

const NOW = new Date("2026-11-29T17:00:00.000Z");
const CANCELLED_AT = "2026-11-29T18:45:00.000Z";

const bookings = [
  {
    id: 101,
    user_id: 1,
    event_id: 10,
    created_at: "2026-11-20T16:15:00.000Z",
    cancelled_at: null,
    status: "confirmed",
    event_name: "Upcoming Tech Conference",
    start_time: "2026-12-01T15:00:00.000Z",
    end_time: "2026-12-01T18:00:00.000Z",
    venue_name: "Innovation Hub",
    venue_address: "100 King Street West",
    image_url: null,
  },
  {
    id: 102,
    user_id: 1,
    event_id: 11,
    created_at: "2026-11-21T16:15:00.000Z",
    cancelled_at: null,
    status: "confirmed",
    event_name: "Happening Now Workshop",
    start_time: "2026-11-29T16:30:00.000Z",
    end_time: "2026-11-29T17:30:00.000Z",
    venue_name: "Toronto Convention Centre",
    venue_address: "255 Front Street West",
    image_url: null,
  },
  {
    id: 103,
    user_id: 1,
    event_id: 12,
    created_at: "2026-11-22T16:15:00.000Z",
    cancelled_at: null,
    status: "confirmed",
    event_name: "Past Design Meetup",
    start_time: "2026-11-28T15:00:00.000Z",
    end_time: "2026-11-28T18:00:00.000Z",
    venue_name: "Design Studio",
    venue_address: "50 Spadina Avenue",
    image_url: null,
  },
  {
    id: 104,
    user_id: 1,
    event_id: 13,
    created_at: "2026-11-23T16:15:00.000Z",
    cancelled_at: "2026-11-24T18:45:00.000Z",
    status: "cancelled",
    event_name: "Cancelled Networking Event",
    start_time: "2026-12-05T15:00:00.000Z",
    end_time: "2026-12-05T18:00:00.000Z",
    venue_name: "Community Hall",
    venue_address: "20 Bay Street",
    image_url: null,
  },
];

test.use({ timezoneId: "America/Toronto" });

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: NOW });

  await page.route("**/users/*/bookings", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(bookings),
    });
  });
});

test("renders booking history and booking metadata", async ({ page }) => {
  await page.goto("/bookings");

  await expect(
    page.getByRole("heading", { name: "Booking History" }),
  ).toBeVisible();

  await expect(page.locator(".booking-card")).toHaveCount(4);

  await expect(
    page.getByRole("heading", { name: "Upcoming Tech Conference" }),
  ).toBeVisible();

  await expect(page.getByText("Innovation Hub")).toBeVisible();
  await expect(page.getByText("100 King Street West")).toBeVisible();

  await expect(
    page.locator(".booking-card__status--confirmed"),
  ).toHaveCount(3);

  await expect(
    page.locator(".booking-card__status--cancelled"),
  ).toHaveCount(1);

  const cancelledCard = page
    .locator(".booking-card")
    .filter({ hasText: "Cancelled Networking Event" });

  await expect(cancelledCard.getByText("Cancelled at")).toBeVisible();
  await expect(cancelledCard.getByText("Booked at")).toBeVisible();
});

test("switches booking timestamps between 12h and 24h formats", async ({
  page,
}) => {
  await page.goto("/bookings");

  const confirmedCard = page
    .locator(".booking-card")
    .filter({ hasText: "Upcoming Tech Conference" });

  const cancelledCard = page
    .locator(".booking-card")
    .filter({ hasText: "Cancelled Networking Event" });

  const bookedAt = confirmedCard
    .locator(".card-metadata-label")
    .filter({ hasText: /^Booked at/ })
    .locator(".card-metadata-label__value");
  const cancelledAt = cancelledCard
    .locator(".card-metadata-label")
    .filter({ hasText: /^Cancelled at/ })
    .locator(".card-metadata-label__value");

  await expect(
    page.getByRole("button", { name: "12h" }),
  ).toHaveAttribute("aria-pressed", "true");

  await expect(bookedAt).toContainText(/AM|PM/);
  await expect(cancelledAt).toContainText(/AM|PM/);

  await page.getByRole("button", { name: "24h" }).click();

  await expect(
    page.getByRole("button", { name: "24h" }),
  ).toHaveAttribute("aria-pressed", "true");

  await expect(bookedAt).not.toContainText(/AM|PM/);
  await expect(cancelledAt).not.toContainText(/AM|PM/);

  await page.getByRole("button", { name: "12h" }).click();

  await expect(bookedAt).toContainText(/AM|PM/);
  await expect(cancelledAt).toContainText(/AM|PM/);
});

test("filters bookings by status and event time", async ({ page }) => {
  await page.goto("/bookings");

  const filters = [
    { name: "All", expected: 4, visible: "Upcoming Tech Conference" },
    { name: "Upcoming", expected: 1, visible: "Upcoming Tech Conference" },
    { name: "Happening Now", expected: 1, visible: "Happening Now Workshop" },
    { name: "Past", expected: 1, visible: "Past Design Meetup" },
    { name: "Cancelled", expected: 1, visible: "Cancelled Networking Event" },
  ];

  for (const filter of filters) {
    await page.getByRole("button", { name: filter.name, exact: true }).click();

    await expect(
      page.getByRole("button", { name: filter.name, exact: true }),
    ).toHaveAttribute("aria-pressed", "true");

    await expect(page.locator(".booking-card")).toHaveCount(filter.expected);

    await expect(
      page.getByRole("heading", { name: filter.visible }),
    ).toBeVisible();
  }
});

test("cancels a booking and displays its returned cancellation timestamp", async ({
  page,
}) => {
  let cancellationRequestReceived = false;

  await page.route("**/bookings/101", async (route) => {
    if (route.request().method() !== "DELETE") {
      await route.continue();
      return;
    }

    cancellationRequestReceived = true;

    expect(route.request().postDataJSON()).toEqual({
      user_id: 1,
    });

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: 101,
        status: "cancelled",
        cancelled_at: CANCELLED_AT,
      }),
    });
  });

  await page.goto("/bookings");

  const bookingCard = page
    .locator(".booking-card")
    .filter({ hasText: "Upcoming Tech Conference" });

  await bookingCard.getByRole("button", { name: "Cancel Booking" }).click();

  await expect(
    page.getByRole("heading", { name: "Cancel Booking?" }),
  ).toBeVisible();

  await page
    .locator(".modal-actions")
    .getByRole("button", { name: "Cancel Booking" })
    .click();

  await expect(bookingCard.locator(".booking-card__status--cancelled"))
    .toHaveText("Cancelled");

  const cancelledAtValue = bookingCard
    .locator(".card-metadata-label")
    .filter({ hasText: /^Cancelled at/ })
    .locator(".card-metadata-label__value");

  await expect(cancelledAtValue).toBeVisible();
  await expect(cancelledAtValue).toHaveText("November 29, 2026 at 1:45:00 PM");

  expect(cancellationRequestReceived).toBe(true);
});

test("keeps booking cards within the viewport at common screen sizes", async ({
  page,
}) => {
  const viewports = [
    { width: 375, height: 812, columns: 1 },
    { width: 768, height: 1024, columns: 2 },
    { width: 1440, height: 900, columns: 2 },
  ];

  for (const viewport of viewports) {
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    });

    await page.goto("/bookings");

    await expect(page.locator(".booking-card")).toHaveCount(4);

    const geometry = await page.evaluate(() => {
      const cards = Array.from(
        document.querySelectorAll(".booking-card"),
      );

      return {
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        cardRects: cards.map((card) => {
          const rect = card.getBoundingClientRect();

          return {
            left: rect.left,
            right: rect.right,
            width: rect.width,
          };
        }),
      };
    });

    const distinctColumns = new Set(
      geometry.cardRects.map((rect) => Math.round(rect.left)),
    );

    expect(distinctColumns.size).toBe(viewport.columns);

    for (const rect of geometry.cardRects) {
      expect(rect.width).toBeGreaterThan(0);
      expect(rect.left).toBeGreaterThanOrEqual(0);
      expect(rect.right).toBeLessThanOrEqual(viewport.width + 1);
    }

    expect(geometry.documentWidth).toBeLessThanOrEqual(
      geometry.viewportWidth + 1,
    );
  }
});

test("toggles between light and dark themes", async ({ page }) => {
  await page.goto("/bookings");

  const app = page.locator("#app");

  await expect(app).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();

  await expect(app).toHaveAttribute("data-theme", "dark");
  expect(await app.evaluate((el) => getComputedStyle(el).backgroundColor))
    .toBe("rgb(34, 34, 34)");

  await page.getByRole("button", { name: "Switch to light mode" }).click();

  await expect(app).toHaveAttribute("data-theme", "light");
});
