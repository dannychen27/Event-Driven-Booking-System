import { getJson } from "../helpers/http";

interface Venue {
  id: number;
  name: string;
  address: string;
  description: string;
  venue_type: string;
  image_url: string;
  amenities: string[];
  accessibility_features: string[];
  transit_info: string | null;
}

interface ApiError {
  message: string | string[];
  error: string;
  statusCode: number;
}

jest.setTimeout(30_000);

const smokeTestDescribe =
  process.env.RUN_PRODUCTION_SMOKE === "true" ? describe : describe.skip;

smokeTestDescribe("Production smoke tests: venues", () => {
  let venues: Venue[];

  beforeAll(async () => {
    const response = await getJson<Venue[]>("/venues");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);

    venues = response.body;
  });

  it("returns a non-empty list of valid venues", () => {
    expect(venues.length).toBeGreaterThan(0);

    for (const venue of venues) {
      expect(Number.isSafeInteger(venue.id)).toBe(true);
      expect(venue.id).toBeGreaterThan(0);

      expect(typeof venue.name).toBe("string");
      expect(typeof venue.address).toBe("string");
      expect(typeof venue.description).toBe("string");
      expect(typeof venue.venue_type).toBe("string");
      expect(typeof venue.image_url).toBe("string");

      expect(Array.isArray(venue.amenities)).toBe(true);
      expect(venue.amenities.every((item) => typeof item === "string")).toBe(
        true,
      );

      expect(Array.isArray(venue.accessibility_features)).toBe(true);
      expect(
        venue.accessibility_features.every(
          (item) => typeof item === "string",
        ),
      ).toBe(true);

      expect(
        venue.transit_info === null ||
          typeof venue.transit_info === "string",
      ).toBe(true);
    }
  });

  it("returns valid details for a venue", async () => {
    const venueId = venues[0].id;
    const response = await getJson<Venue>(`/venues/${venueId}`);

    expect(response.status).toBe(200);

    const venue = response.body;

    expect(venue.id).toBe(venueId);
    expect(typeof venue.name).toBe("string");
    expect(typeof venue.address).toBe("string");
    expect(typeof venue.description).toBe("string");
    expect(typeof venue.venue_type).toBe("string");
    expect(typeof venue.image_url).toBe("string");

    expect(Array.isArray(venue.amenities)).toBe(true);
    expect(Array.isArray(venue.accessibility_features)).toBe(true);

    expect(
      venue.transit_info === null ||
        typeof venue.transit_info === "string",
    ).toBe(true);
  });

  it("rejects a non-numeric venue ID", async () => {
    const response = await getJson<ApiError>("/venues/abc");

    expect(response.status).toBe(400);
    expect(response.body.statusCode).toBe(400);
    expect(response.body.message).toContain(
      "Route ID must be a positive integer",
    );
  });
});
