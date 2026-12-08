import { expect, test } from "@playwright/test";

const viewportProfiles = [
  { name: "small mobile", width: 320, height: 740, layout: "stacked" },
  { name: "standard mobile", width: 375, height: 812, layout: "stacked" },
  { name: "large mobile", width: 430, height: 932, layout: "stacked" },
  { name: "tablet portrait", width: 768, height: 1024, layout: "stacked" },
  { name: "breakpoint", width: 1000, height: 800, layout: "stacked" },
  { name: "tablet landscape", width: 1024, height: 768, layout: "columns" },
  { name: "desktop", width: 1440, height: 900, layout: "columns" },
  { name: "large desktop", width: 1920, height: 1080, layout: "columns" },
] as const;

for (const viewport of viewportProfiles) {
  test(`${viewport.name} (${viewport.width}px)`, async ({ page }) => {
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    });

    await page.goto("/events?skeleton=events");

    const eventsPage = page.locator(".events-page");

    await expect(eventsPage).toHaveAttribute("aria-busy", "true");
    await expect(
      page.getByRole("status").filter({ hasText: "Loading events..." }),
    ).toBeAttached();

    await expect(page.locator(".events-page__search-row")).toBeVisible();
    await expect(
      page.locator(".events-page__search-row .events-search-disclosure"),
    ).toHaveCount(2);

    await expect(page.locator(".events-page__sidebar")).toBeVisible();
    await expect(
      page.locator(".calendar-search-disclosure"),
    ).toBeVisible();

    await expect(page.locator(".events-page__results")).toBeVisible();
    await expect(page.locator(".event-card-skeleton")).toHaveCount(3);

    const geometry = await page.evaluate(() => {
      const selectors = {
        searchRow: ".events-page__search-row",
        sidebar: ".events-page__sidebar",
        results: ".events-page__results",
        grid: ".events-page__grid",
      };

      const elements = Object.fromEntries(
        Object.entries(selectors).map(([key, selector]) => [
          key,
          document.querySelector(selector),
        ]),
      );

      if (
        !elements.searchRow ||
        !elements.sidebar ||
        !elements.results ||
        !elements.grid
      ) {
        throw new Error("Missing Events loading layout regions.");
      }

      const rect = (element: Element) => {
        const bounds = element.getBoundingClientRect();

        return {
          x: bounds.x,
          y: bounds.y,
          right: bounds.right,
          bottom: bounds.bottom,
          width: bounds.width,
        };
      };

      return {
        searchRow: rect(elements.searchRow),
        sidebar: rect(elements.sidebar),
        results: rect(elements.results),
        grid: rect(elements.grid),
        cards: Array.from(
          document.querySelectorAll(".event-card-skeleton"),
          rect,
        ),
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
      };
    });

    for (const region of [
      geometry.searchRow,
      geometry.sidebar,
      geometry.results,
      geometry.grid,
      ...geometry.cards,
    ]) {
      expect(region.width).toBeGreaterThan(0);
      expect(region.x).toBeGreaterThanOrEqual(0);
      expect(region.right).toBeLessThanOrEqual(
        geometry.viewportWidth + 1,
      );
    }

    expect(geometry.documentWidth).toBeLessThanOrEqual(
      geometry.viewportWidth + 1,
    );

    expect(geometry.grid.width).toBeGreaterThan(0);

    if (viewport.layout === "columns") {
      expect(geometry.sidebar.right).toBeLessThanOrEqual(
        geometry.results.x,
      );
      expect(Math.abs(geometry.sidebar.y - geometry.results.y))
        .toBeLessThanOrEqual(1);
    } else {
      expect(geometry.results.y).toBeGreaterThanOrEqual(
        geometry.sidebar.bottom,
      );
    }
  });
}
