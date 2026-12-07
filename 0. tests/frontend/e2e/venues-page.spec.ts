import { expect, test } from "@playwright/test";

const venues = [
  {
    id: 101,
    name: "Harbour Community Centre",
    address: "25 Queen Street West",
    description: "Flexible rooms for workshops and community events.",
    venue_type: "Community Centre",
    image_url: null,
    amenities: ["Wi-Fi", "Meeting rooms"],
    accessibility_features: ["Wheelchair accessible"],
    transit_info: "Near Queen station",
  },
  {
    id: 102,
    name: "Toronto Reference Library",
    address: "789 Yonge Street",
    description: "A public library with study and event spaces.",
    venue_type: "Library",
    image_url: null,
    amenities: ["Study rooms"],
    accessibility_features: ["Elevators"],
    transit_info: "Near Bloor-Yonge station",
  },
  {
    id: 103,
    name: "Design Exchange",
    address: "234 Bay Street",
    description: "Exhibitions and creative industry events.",
    venue_type: "Museum",
    image_url: null,
    amenities: ["Exhibition space"],
    accessibility_features: [],
    transit_info: "Near King station",
  },
  {
    id: 104,
    name: "Riverside Theatre",
    address: "100 Queen Street East",
    description: "A theatre for performances and presentations.",
    venue_type: "Theatre",
    image_url: null,
    amenities: ["Stage"],
    accessibility_features: ["Accessible seating"],
    transit_info: "Near Queen station",
  },
];

test.beforeEach(async ({ page }) => {
  await page.route("**/venues", async (route) => {
    if (route.request().resourceType() === "document") {
      await route.continue();
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(venues),
    });
  });
});

test("renders venue cards, metadata, and sorted venue types", async ({
  page,
}) => {
  await page.goto("/venues");

  await expect(
    page.getByRole("heading", { name: "Venues", exact: true }),
  ).toBeVisible();

  await expect(page.locator(".venue-card")).toHaveCount(4);

  const firstCard = page
    .locator(".venue-card")
    .filter({ hasText: "Harbour Community Centre" });

  await expect(
    firstCard.getByText("Community Centre", { exact: true }),
  ).toBeVisible();

  await expect(
    firstCard.getByText("Flexible rooms for workshops and community events."),
  ).toBeVisible();

  await expect(
    firstCard.getByText("25 Queen Street West"),
  ).toBeVisible();

  await expect(
    firstCard.getByRole("link", { name: /View events at this venue/ }),
  ).toHaveAttribute("href", "/events?venueId=101");

  const venueTypeOptions = await page
    .locator("#venue-type option")
    .allTextContents();

  expect(venueTypeOptions).toEqual([
    "All venue types",
    "Community Centre",
    "Library",
    "Museum",
    "Theatre",
  ]);
});

test("filters venues immediately by venue type", async ({ page }) => {
  await page.goto("/venues");

  await page.getByLabel("Venue type").selectOption("Library");

  await expect(page.locator(".venue-card")).toHaveCount(1);
  await expect(
    page.getByRole("heading", { name: "Toronto Reference Library" }),
  ).toBeVisible();

  await expect(
    page.locator(".venue-card").filter({ hasText: "Community Centre" }),
  ).toHaveCount(0);

  await expect(
    page.getByRole("button", {
      name: "Remove Venue type filter: Library",
    }),
  ).toBeVisible();
});

test("applies keyword search only after submission", async ({ page }) => {
  await page.goto("/venues");

  const searchInput = page.getByLabel("Search venues");

  await searchInput.fill("Harbour");

  // Typing alone must not apply the keyword filter.
  await expect(page.locator(".venue-card")).toHaveCount(4);

  await page.getByRole("button", { name: "Search", exact: true }).click();

  await expect(page.locator(".venue-card")).toHaveCount(1);
  await expect(
    page.getByRole("heading", { name: "Harbour Community Centre" }),
  ).toBeVisible();

  await expect(
    page.getByRole("button", {
      name: "Remove Keyword filter: Harbour",
    }),
  ).toBeVisible();

  // Clearing the search query also removes the submitted keyword filter.
  await page.getByRole("button", { name: "Clear query" }).click();

  await expect(page.locator(".venue-card")).toHaveCount(4);
  await expect(
    page.getByRole("button", { name: "Clear all" }),
  ).toHaveCount(0);
});

test("applies location filtering only after submission", async ({ page }) => {
  await page.goto("/venues");

  const locationInput = page.getByLabel("Location");

  await locationInput.fill("Queen Street");

  // Typing alone must not apply the location filter.
  await expect(page.locator(".venue-card")).toHaveCount(4);

  await page.getByRole("button", { name: "Apply location" }).click();

  await expect(page.locator(".venue-card")).toHaveCount(2);
  await expect(
    page.getByRole("heading", { name: "Harbour Community Centre" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Riverside Theatre" }),
  ).toBeVisible();

  await expect(
    page.getByRole("button", {
      name: "Remove Location filter: Queen Street",
    }),
  ).toBeVisible();
});

test("removes individual filters and clears all active filters", async ({
  page,
}) => {
  await page.goto("/venues");

  await page.getByLabel("Search venues").fill("Harbour");
  await page.getByRole("button", { name: "Search", exact: true }).click();

  await page.getByLabel("Venue type").selectOption("Community Centre");

  await page.getByLabel("Location").fill("Queen Street");
  await page.getByRole("button", { name: "Apply location" }).click();

  await expect(page.locator(".venue-card")).toHaveCount(1);

  await page.getByRole("button", {
    name: "Remove Keyword filter: Harbour",
  }).click();

  await expect(page.locator(".venue-card")).toHaveCount(1);

  await page.getByRole("button", {
    name: "Remove Venue type filter: Community Centre",
  }).click();

  await expect(page.locator(".venue-card")).toHaveCount(2);

  await page.getByRole("button", {
    name: "Remove Location filter: Queen Street",
  }).click();

  await expect(page.locator(".venue-card")).toHaveCount(4);
  await expect(
    page.getByRole("button", { name: "Clear all" }),
  ).toHaveCount(0);

  // Verify the bulk-clear action independently.
  await page.getByLabel("Venue type").selectOption("Library");

  await expect(page.locator(".venue-card")).toHaveCount(1);

  await page.getByRole("button", { name: "Clear all" }).click();

  await expect(page.locator(".venue-card")).toHaveCount(4);
  await expect(page.getByLabel("Venue type")).toHaveValue("");
});

test("shows an empty state when no venues match the filters", async ({
  page,
}) => {
  await page.goto("/venues");

  await page.getByLabel("Search venues").fill("Nonexistent Venue");
  await page.getByRole("button", { name: "Search", exact: true }).click();

  await expect(page.locator(".venue-card")).toHaveCount(0);
  await expect(
    page.getByText("No venues match your selected filters. Try changing or clearing your filters."),
  ).toBeVisible();

  await expect(
    page.getByRole("button", {
      name: "Remove Keyword filter: Nonexistent Venue",
    }),
  ).toBeVisible();
});

test("keeps loaded venue layout within the viewport at common screen sizes", async ({
  page,
}) => {
  const viewports = [
    { width: 375, height: 812, layout: "stacked" },
    { width: 768, height: 1024, layout: "stacked" },
    { width: 1000, height: 800, layout: "stacked" },
    { width: 1024, height: 768, layout: "columns" },
    { width: 1440, height: 900, layout: "columns" },
  ];

  for (const viewport of viewports) {
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    });

    await page.goto("/venues");

    await expect(page.locator(".venue-card")).toHaveCount(4);

    const geometry = await page.evaluate(() => {
      const sidebar = document.querySelector(".venues-page__sidebar");
      const results = document.querySelector(".venues-page__results");
      const cards = Array.from(
        document.querySelectorAll(".venue-card"),
      );

      if (!sidebar || !results || cards.length === 0) {
        throw new Error("Missing loaded Venues page layout elements.");
      }

      const sidebarRect = sidebar.getBoundingClientRect();
      const resultsRect = results.getBoundingClientRect();

      return {
        sidebar: {
          x: sidebarRect.x,
          y: sidebarRect.y,
          right: sidebarRect.right,
          bottom: sidebarRect.bottom,
        },
        results: {
          x: resultsRect.x,
          y: resultsRect.y,
          right: resultsRect.right,
        },
        cards: cards.map((card) => {
          const rect = card.getBoundingClientRect();

          return {
            left: rect.left,
            right: rect.right,
            width: rect.width,
          };
        }),
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
      };
    });

    expect(geometry.sidebar.x).toBeGreaterThanOrEqual(0);
    expect(geometry.results.x).toBeGreaterThanOrEqual(0);

    expect(geometry.sidebar.right).toBeLessThanOrEqual(
      geometry.viewportWidth + 1,
    );
    expect(geometry.results.right).toBeLessThanOrEqual(
      geometry.viewportWidth + 1,
    );

    expect(geometry.documentWidth).toBeLessThanOrEqual(
      geometry.viewportWidth + 1,
    );

    for (const card of geometry.cards) {
      expect(card.width).toBeGreaterThan(0);
      expect(card.left).toBeGreaterThanOrEqual(0);
      expect(card.right).toBeLessThanOrEqual(
        geometry.viewportWidth + 1,
      );
    }

    if (viewport.layout === "columns") {
      expect(geometry.sidebar.right).toBeLessThanOrEqual(
        geometry.results.x,
      );
      expect(
        Math.abs(geometry.sidebar.y - geometry.results.y),
      ).toBeLessThanOrEqual(1);
    } else {
      expect(geometry.results.y).toBeGreaterThanOrEqual(
        geometry.sidebar.bottom,
      );
    }
  }
});

test("toggles between light and dark themes", async ({ page }) => {
  await page.goto("/venues");

  const app = page.locator("#app");

  await expect(app).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();

  await expect(app).toHaveAttribute("data-theme", "dark");
  expect(await app.evaluate((el) => getComputedStyle(el).backgroundColor))
    .toBe("rgb(34, 34, 34)");

  await page.getByRole("button", { name: "Switch to light mode" }).click();

  await expect(app).toHaveAttribute("data-theme", "light");
});
