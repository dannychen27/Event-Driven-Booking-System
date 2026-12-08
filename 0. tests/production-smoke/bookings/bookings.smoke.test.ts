import { getJson } from "../helpers/http";

interface Booking {
  id: number;
  user_id: number;
  event_id: number;
  event_name: string;
  status: string;
  created_at: string;
  start_time: string;
  end_time: string;
  cancelled_at: string | null;
  image_url: string;
  venue_name: string;
  venue_address: string;
}

const smokeTestDescribe =
  process.env.RUN_PRODUCTION_SMOKE === "true" ? describe : describe.skip;

jest.setTimeout(30_000);

smokeTestDescribe("Production smoke tests: bookings", () => {
  let bookings: Booking[];
  let userId: number;

  beforeAll(async () => {
    const configuredUserId = process.env.SMOKE_TEST_USER_ID ?? "1";

    if (!/^[1-9]\d*$/.test(configuredUserId)) {
      throw new Error("SMOKE_TEST_USER_ID must be a positive integer.");
    }

    userId = Number(configuredUserId);

    if (!Number.isSafeInteger(userId)) {
      throw new Error("SMOKE_TEST_USER_ID must be a safe integer.");
    }

    const response = await getJson<Booking[]>(
      `/users/${userId}/bookings`,
    );

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);

    bookings = response.body;
  });

  it("returns a non-empty list of valid bookings for the requested user", () => {
    expect(bookings.length).toBeGreaterThan(0);

    for (const booking of bookings) {
      expect(Number.isSafeInteger(booking.id)).toBe(true);
      expect(booking.id).toBeGreaterThan(0);

      expect(Number.isSafeInteger(booking.user_id)).toBe(true);
      expect(booking.user_id).toBe(userId);

      expect(Number.isSafeInteger(booking.event_id)).toBe(true);
      expect(booking.event_id).toBeGreaterThan(0);

      expect(typeof booking.event_name).toBe("string");
      expect(typeof booking.status).toBe("string");
      expect(typeof booking.image_url).toBe("string");
      expect(typeof booking.venue_name).toBe("string");
      expect(typeof booking.venue_address).toBe("string");

      const createdAt = Date.parse(booking.created_at);
      const startTime = Date.parse(booking.start_time);
      const endTime = Date.parse(booking.end_time);

      expect(Number.isNaN(createdAt)).toBe(false);
      expect(Number.isNaN(startTime)).toBe(false);
      expect(Number.isNaN(endTime)).toBe(false);
      expect(endTime).toBeGreaterThan(startTime);

      expect(
        booking.cancelled_at === null ||
          (typeof booking.cancelled_at === "string" &&
            !Number.isNaN(Date.parse(booking.cancelled_at))),
      ).toBe(true);
    }
  });
});
