import { expect, test } from "@playwright/test";

const viewportProfiles = [
  { name: "small mobile", width: 320, height: 740, columns: 1 },
  { name: "standard mobile", width: 375, height: 812, columns: 1 },
  { name: "large mobile", width: 430, height: 932, columns: 1 },
  { name: "breakpoint", width: 760, height: 800, columns: 1 },
  { name: "tablet portrait", width: 768, height: 1024, columns: 2 },
  { name: "tablet landscape", width: 1024, height: 768, columns: 2 },
  { name: "desktop", width: 1440, height: 900, columns: 2 },
  { name: "large desktop", width: 1920, height: 1080, columns: 2 },
] as const;

for (const viewport of viewportProfiles) {
  test(`${viewport.name} (${viewport.width}px)`, async ({ page }) => {
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    });

    await page.goto("/bookings?skeleton=bookings");

    await expect(page.locator(".bookings-page")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    await expect(page.locator(".skeleton-loading__cards")).toBeVisible();
    await expect(page.locator(".booking-card-skeleton")).toHaveCount(3);
    await expect(
      page.locator(".booking-filters-skeleton__item"),
    ).toHaveCount(5);
    await expect(
      page.locator(".booking-time-format-skeleton__item"),
    ).toHaveCount(2);

    const geometry = await page.evaluate(() => {
      const grid = document.querySelector(".skeleton-loading__cards");
      const cards = Array.from(
        document.querySelectorAll(".booking-card-skeleton"),
      );

      if (!grid || cards.length !== 3) {
        throw new Error("Missing Bookings loading grid or skeleton cards.");
      }

      const gridRect = grid.getBoundingClientRect();
      const cardRects = cards.map((card) => card.getBoundingClientRect());
      const filterItems = Array.from(
        document.querySelectorAll(".booking-filters-skeleton__item"),
      );
      const filterRects = filterItems.map((item) =>
        item.getBoundingClientRect(),
      );
      const toggleItems = Array.from(
        document.querySelectorAll(".booking-time-format-skeleton__item"),
      );
      const toggleRects = toggleItems.map((item) =>
        item.getBoundingClientRect(),
      );

      return {
        gridWidth: gridRect.width,
        filterRights: filterRects.map((rect) => rect.right),
        filterWidths: filterRects.map((rect) => rect.width),
        toggleRights: toggleRects.map((rect) => rect.right),
        toggleWidths: toggleRects.map((rect) => rect.width),
        cardWidths: cardRects.map((rect) => rect.width),
        cardLefts: cardRects.map((rect) => rect.left),
        cardRights: cardRects.map((rect) => rect.right),
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
      };
    });

    const distinctColumns = new Set(
      geometry.cardLefts.map((left) => Math.round(left)),
    );

    expect(distinctColumns.size).toBe(viewport.columns);

    for (const cardWidth of geometry.cardWidths) {
      expect(cardWidth).toBeGreaterThan(0);
    }

    for (const cardRight of geometry.cardRights) {
      expect(cardRight).toBeLessThanOrEqual(
        geometry.viewportWidth + 1,
      );
    }

    for (const filterRight of geometry.filterRights) {
      expect(filterRight).toBeLessThanOrEqual(
        geometry.viewportWidth + 1,
      );
    }

    for (const filterWidth of geometry.filterWidths) {
      expect(filterWidth).toBeGreaterThan(0);
    }

    for (const toggleRight of geometry.toggleRights) {
      expect(toggleRight).toBeLessThanOrEqual(
        geometry.viewportWidth + 1,
      );
    }

    for (const toggleWidth of geometry.toggleWidths) {
      expect(toggleWidth).toBeGreaterThan(0);
    }

    expect(geometry.gridWidth).toBeLessThanOrEqual(
      geometry.viewportWidth,
    );
    expect(geometry.documentWidth).toBeLessThanOrEqual(
      geometry.viewportWidth + 1,
    );
  });
}
