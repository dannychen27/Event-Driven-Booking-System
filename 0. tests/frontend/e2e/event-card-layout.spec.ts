import { expect, test } from "@playwright/test";

const viewportProfiles = [
  { name: "small mobile", width: 320, height: 740 },
  { name: "standard mobile", width: 375, height: 812 },
  { name: "large mobile", width: 430, height: 932 },
  { name: "tablet portrait", width: 768, height: 1024 },
  { name: "tablet landscape", width: 1024, height: 768 },
  { name: "desktop", width: 1440, height: 900 },
  { name: "large desktop", width: 1920, height: 1080 },
];

const themes = ["light", "dark"] as const;

type Rect = {
  top: number;
  width: number;
  height: number;
};

function expectWithin(
  description: string,
  first: number,
  second: number,
  tolerance: number,
) {
  expect(
    Math.abs(first - second),
    `${description}: ${first}px versus ${second}px; tolerance ${tolerance}px`,
  ).toBeLessThanOrEqual(tolerance);
}

for (const viewport of viewportProfiles) {
  for (const theme of themes) {
    test(`${viewport.name} (${viewport.width}px), ${theme} theme`, async ({ page }) => {
      await page.setViewportSize({
        width: viewport.width,
        height: viewport.height,
      });

      await page.goto("/");

      const geometry = await page.evaluate(async (selectedTheme) => {
        document.body.innerHTML = `
          <div id="app" data-theme="${selectedTheme}">
            <div id="event-card-layout-mount"></div>
          </div>
        `;

        const fixturePath = "/src/test-fixtures/EventCardLayoutFixture.tsx";
        const fixture = await import(fixturePath);

        fixture.renderEventCardLayoutFixture(selectedTheme);

        const loaded = document.querySelector(
          ".event-card:not(.event-card-skeleton)",
        );

        const skeleton = document.querySelector(".event-card-skeleton");

        if (!loaded || !skeleton) {
          throw new Error("Could not find both loaded and skeleton EventCards.");
        }

        const loadedCardRect = loaded.getBoundingClientRect();
        const skeletonCardRect = skeleton.getBoundingClientRect();

        const getRect = (
          card: Element,
          cardRect: DOMRect,
          selector: string,
        ): Rect => {
          const element = card.querySelector(selector);

          if (!element) {
            throw new Error(`Missing layout element: ${selector}`);
          }

          const rect = element.getBoundingClientRect();

          return {
            top: rect.top - cardRect.top,
            width: rect.width,
            height: rect.height,
          };
        };

        const getDirectMetadata = (card: Element, label: string) => {
          const rows = Array.from(card.children).filter((child) =>
            child.classList.contains("card-metadata-label"),
          );

          const row = rows.find((child) =>
            child.textContent?.includes(label),
          );

          if (!row) {
            throw new Error(`Missing direct metadata row: ${label}`);
          }

          return row;
        };

        const loadedDate = getDirectMetadata(loaded, "Date & Time");
        const loadedAttendance = getDirectMetadata(loaded, "Attendance");

        const loadedAction = loaded.querySelector("button");
        const skeletonAction = skeleton.querySelector(
          ".event-card-skeleton__action",
        );

        if (!loadedAction || !skeletonAction) {
          throw new Error("Missing booking action or its skeleton placeholder.");
        }

        const getElementRect = (
          element: Element,
          cardRect: DOMRect,
        ): Rect => {
          const rect = element.getBoundingClientRect();

          return {
            top: rect.top - cardRect.top,
            width: rect.width,
            height: rect.height,
          };
        };

        const loadedBackground = getComputedStyle(loaded).backgroundColor;
        const skeletonBackground = getComputedStyle(skeleton).backgroundColor;

        return {
          loadedWidth: loadedCardRect.width,
          skeletonWidth: skeletonCardRect.width,

          loaded: {
            image: getRect(loaded, loadedCardRect, ".event-card__image-wrapper"),
            header: getRect(loaded, loadedCardRect, ".event-card-header"),
            description: getRect(loaded, loadedCardRect, ".event-card-description"),
            details: getRect(loaded, loadedCardRect, ".event-card-details"),
            date: getElementRect(loadedDate, loadedCardRect),
            attendance: getElementRect(loadedAttendance, loadedCardRect),
            action: getElementRect(loadedAction, loadedCardRect),
          },

          skeleton: {
            image: getRect(skeleton, skeletonCardRect, ".event-card__image-wrapper"),
            header: getRect(skeleton, skeletonCardRect, ".event-card-header"),
            description: getRect(
              skeleton,
              skeletonCardRect,
              ".event-card-skeleton__description",
            ),
            details: getRect(skeleton, skeletonCardRect, ".event-card-details"),
            date: getRect(
              skeleton,
              skeletonCardRect,
              ".event-card-skeleton__date",
            ),
            attendance: getRect(
              skeleton,
              skeletonCardRect,
              ".event-card-skeleton__attendance",
            ),
            action: getElementRect(skeletonAction, skeletonCardRect),
          },

          loadedBackground,
          skeletonBackground,
          surface: getComputedStyle(document.getElementById("app")!)
            .getPropertyValue("--surface")
            .trim(),
          appWidth: document.getElementById("app")!.scrollWidth,
          appClientWidth: document.getElementById("app")!.clientWidth,
          documentWidth: document.documentElement.scrollWidth,
          viewportWidth: window.innerWidth,
          loadedOverflow: loaded.scrollWidth - loaded.clientWidth,
          skeletonOverflow: skeleton.scrollWidth - skeleton.clientWidth,
        };
      }, theme);

      expectWithin(
        "Loaded and skeleton card widths",
        geometry.loadedWidth,
        geometry.skeletonWidth,
        1,
      );

      expectWithin(
        "Image wrapper width",
        geometry.loaded.image.width,
        geometry.skeleton.image.width,
        1,
      );

      expectWithin(
        "Image wrapper height",
        geometry.loaded.image.height,
        geometry.skeleton.image.height,
        1,
      );

      expectWithin(
        "Title/header height",
        geometry.loaded.header.height,
        geometry.skeleton.header.height,
        32,
      );

      expectWithin(
        "Description height",
        geometry.loaded.description.height,
        geometry.skeleton.description.height,
        48,
      );

      expectWithin(
        "Venue/location section height",
        geometry.loaded.details.height,
        geometry.skeleton.details.height,
        32,
      );

      expectWithin(
        "Date section height",
        geometry.loaded.date.height,
        geometry.skeleton.date.height,
        32,
      );

      expectWithin(
        "Attendance section height",
        geometry.loaded.attendance.height,
        geometry.skeleton.attendance.height,
        32,
      );

      expectWithin(
        "Booking action height",
        geometry.loaded.action.height,
        geometry.skeleton.action.height,
        12,
      );

      const sections: Array<keyof typeof geometry.loaded> = [
        "image",
        "header",
        "description",
        "details",
        "date",
        "attendance",
        "action",
      ];

      for (let index = 0; index < sections.length - 1; index += 1) {
        const current = sections[index];
        const next = sections[index + 1];

        const loadedGap =
          geometry.loaded[next].top -
          (geometry.loaded[current].top + geometry.loaded[current].height);

        const skeletonGap =
          geometry.skeleton[next].top -
          (geometry.skeleton[current].top + geometry.skeleton[current].height);

        expectWithin(
          `${current} to ${next} spacing`,
          loadedGap,
          skeletonGap,
          16,
        );
      }

      expect(geometry.surface).not.toBe("");
      expect(geometry.loadedBackground).toBe(geometry.skeletonBackground);

      expect(geometry.appWidth).toBeLessThanOrEqual(
        geometry.appClientWidth + 1,
      );

      expect(geometry.documentWidth).toBeLessThanOrEqual(
        geometry.viewportWidth + 1,
      );

      expect(geometry.loadedOverflow).toBeLessThanOrEqual(1);
      expect(geometry.skeletonOverflow).toBeLessThanOrEqual(1);
    });
  }
}
