import { expect, test, type Page } from "@playwright/test";

async function trackApiRequests(
  page: Page,
  pathname: RegExp,
) {
  let requests = 0;

  page.on("request", (request) => {
    const url = new URL(request.url());

    if (
      url.origin === "http://localhost:3000" &&
      pathname.test(url.pathname) &&
      request.method() === "GET"
    ) {
      requests += 1;
    }
  });

  return () => requests;
}

test.describe("Venues demo states", () => {
  test("loading holds the skeleton without fetching venues", async ({ page }) => {
    const getRequests = await trackApiRequests(page, /^\/venues$/);

    await page.goto("/venues?demoState=loading");

    await expect(page.locator(".venues-page")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    await expect(page.getByText("Loading venues...")).toBeVisible();

    expect(getRequests()).toBe(0);
  });

  test("empty renders the empty state without fetching venues", async ({ page }) => {
    const getRequests = await trackApiRequests(page, /^\/venues$/);

    await page.goto("/venues?demoState=empty");

    await expect(
      page.getByText("No venues are available right now."),
    ).toBeVisible();

    expect(getRequests()).toBe(0);
  });

  test("error renders the full-page error without fetching venues", async ({ page }) => {
    const getRequests = await trackApiRequests(page, /^\/venues$/);

    await page.goto("/venues?demoState=error");

    await expect(
      page.getByRole("heading", { name: "We couldn't load the venues." }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Try again" }),
    ).toBeVisible();

    expect(getRequests()).toBe(0);
  });
});

test.describe("Bookings demo states", () => {
  test("loading holds the skeleton without fetching bookings", async ({ page }) => {
    const getRequests = await trackApiRequests(
      page,
      /^\/users\/\d+\/bookings$/,
    );

    await page.goto("/bookings?demoState=loading");

    await expect(page.locator(".bookings-page")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    await expect(page.getByText("Loading bookings...")).toBeVisible();

    expect(getRequests()).toBe(0);
  });

  test("empty renders the empty state without fetching bookings", async ({ page }) => {
    const getRequests = await trackApiRequests(
      page,
      /^\/users\/\d+\/bookings$/,
    );

    await page.goto("/bookings?demoState=empty");

    await expect(
      page.getByText("You haven't made any bookings yet."),
    ).toBeVisible();

    expect(getRequests()).toBe(0);
  });

  test("error renders the full-page error without fetching bookings", async ({ page }) => {
    const getRequests = await trackApiRequests(
      page,
      /^\/users\/\d+\/bookings$/,
    );

    await page.goto("/bookings?demoState=error");

    await expect(
      page.getByRole("heading", { name: "We couldn't load your bookings." }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Try again" }),
    ).toBeVisible();

    expect(getRequests()).toBe(0);
  });
});
