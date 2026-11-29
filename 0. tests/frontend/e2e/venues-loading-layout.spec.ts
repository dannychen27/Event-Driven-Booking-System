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

    await page.goto("/venues?skeleton=venues");

    await expect(page.locator(".venues-page")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    await expect(page.locator(".venues-page__sidebar")).toBeVisible();
    await expect(page.locator(".venues-page__results")).toBeVisible();
    await expect(page.locator(".venue-card-skeleton")).toHaveCount(3);

    const geometry = await page.evaluate(() => {
      const sidebar = document.querySelector(".venues-page__sidebar");
      const results = document.querySelector(".venues-page__results");

      if (!sidebar || !results) {
        throw new Error("Missing Venues loading layout regions.");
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
          bottom: resultsRect.bottom,
        },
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
