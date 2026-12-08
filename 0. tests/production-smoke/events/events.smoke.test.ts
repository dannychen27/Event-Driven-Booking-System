import { getJson } from "../helpers/http";

interface EventSummary {
  id: number;
  name: string;
  venue_id: number;
  start_time: string;
  end_time: string;
  capacity: number;
  attendee_count: number;
  description: string;
  image_url: string;
  venue_address: string;
  venue_name: string;
}

interface EventDetail {
  id: number;
  name: string;
  venue_id: number;
  start_time: string;
  end_time: string;
  capacity: number;
  description: string;
  image_url: string;
  venue_address: string;
  venue_name: string;
}

interface EventAvailability {
  available: number;
  booked: number;
  capacity: number;
}

interface ApiError {
  message: string | string[];
  error: string;
  statusCode: number;
}

jest.setTimeout(30_000);

const smokeTestDescribe =
  process.env.RUN_PRODUCTION_SMOKE === "true" ? describe : describe.skip;

smokeTestDescribe("Production smoke tests: events", () => {
  let events: EventSummary[];

  beforeAll(async () => {
    const response = await getJson<EventSummary[]>("/events");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);

    events = response.body;
  });

  it("returns a non-empty list of valid events", () => {
    expect(events.length).toBeGreaterThan(0);

    for (const event of events) {
      expect(Number.isSafeInteger(event.id)).toBe(true);
      expect(event.id).toBeGreaterThan(0);

      expect(Number.isSafeInteger(event.venue_id)).toBe(true);
      expect(event.venue_id).toBeGreaterThan(0);

      expect(typeof event.name).toBe("string");
      expect(typeof event.description).toBe("string");
      expect(typeof event.image_url).toBe("string");
      expect(typeof event.venue_address).toBe("string");
      expect(typeof event.venue_name).toBe("string");

      expect(Number.isInteger(event.capacity)).toBe(true);
      expect(event.capacity).toBeGreaterThanOrEqual(0);

      expect(Number.isInteger(event.attendee_count)).toBe(true);
      expect(event.attendee_count).toBeGreaterThanOrEqual(0);

      const start = Date.parse(event.start_time);
      const end = Date.parse(event.end_time);

      expect(Number.isNaN(start)).toBe(false);
      expect(Number.isNaN(end)).toBe(false);
      expect(end).toBeGreaterThan(start);
    }
  });

  it("returns valid details for an event", async () => {
    const eventId = events[0].id;
    const response = await getJson<EventDetail>(`/events/${eventId}`);

    expect(response.status).toBe(200);

    const event = response.body;

    expect(event.id).toBe(eventId);
    expect(typeof event.name).toBe("string");
    expect(Number.isSafeInteger(event.venue_id)).toBe(true);
    expect(Number.isInteger(event.capacity)).toBe(true);
    expect(typeof event.description).toBe("string");
    expect(typeof event.image_url).toBe("string");
    expect(typeof event.venue_address).toBe("string");
    expect(typeof event.venue_name).toBe("string");

    expect(Date.parse(event.start_time)).not.toBeNaN();
    expect(Date.parse(event.end_time)).not.toBeNaN();
    expect(Date.parse(event.end_time)).toBeGreaterThan(
      Date.parse(event.start_time),
    );
  });

  it("returns internally consistent availability for an event", async () => {
    const eventId = events[0].id;
    const event = events[0];

    const response = await getJson<EventAvailability>(
      `/events/${eventId}/availability`,
    );

    expect(response.status).toBe(200);

    const availability = response.body;

    expect(Number.isInteger(availability.available)).toBe(true);
    expect(Number.isInteger(availability.booked)).toBe(true);
    expect(Number.isInteger(availability.capacity)).toBe(true);

    expect(availability.available).toBeGreaterThanOrEqual(0);
    expect(availability.booked).toBeGreaterThanOrEqual(0);
    expect(availability.capacity).toBe(event.capacity);

    expect(availability.available + availability.booked).toBe(
      availability.capacity,
    );
  });

  it("rejects a non-numeric event ID", async () => {
    const response = await getJson<ApiError>("/events/abc");

    expect(response.status).toBe(400);
    expect(response.body.statusCode).toBe(400);
    expect(response.body.message).toContain(
      "Route ID must be a positive integer",
    );
  });

  it("rejects an empty search keyword", async () => {
    const response = await getJson<ApiError>(
      "/events/search?keyword=%20%20",
    );

    expect(response.status).toBe(400);
    expect(response.body.statusCode).toBe(400);
    expect(response.body.message).toContain("keyword must not be empty");
  });

  it("rejects malformed search filters", async () => {
    const response = await getJson<ApiError>(
      "/events/search?filters=%7Binvalid",
    );

    expect(response.status).toBe(400);
    expect(response.body.statusCode).toBe(400);
    expect(response.body.message).toContain(
      "filters must contain valid JSON",
    );
  });
});
