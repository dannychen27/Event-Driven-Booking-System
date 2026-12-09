import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { getJson } from "../helpers/http";

interface VenueRecord {
  id: number;
  name: string;
  address: string;
  venue_type: string;
}

interface EventRecord {
  id: number;
  name: string;
  venue_id: number;
  start_time: string;
  end_time: string;
  capacity: number;
}

interface BookingRecord {
  id: number;
  user_id: number;
  event_id: number;
  status: string;
  created_at: string;
  cancelled_at: string | null;
}

interface PersistenceSnapshot {
  venues: VenueRecord[];
  events: EventRecord[];
  bookings: BookingRecord[];
}

interface PersistenceBaseline {
  schemaVersion: 1;
  capturedAt: string;
  userId: number;
  snapshot: PersistenceSnapshot;
}

const mode = process.env.SMOKE_PERSISTENCE_MODE;
const enabled =
  process.env.RUN_PRODUCTION_SMOKE === "true" &&
  (mode === "baseline" || mode === "verify");

if (
  process.env.RUN_PRODUCTION_SMOKE === "true" &&
  mode !== undefined &&
  mode !== "baseline" &&
  mode !== "verify"
) {
  throw new Error(
    'SMOKE_PERSISTENCE_MODE must be either "baseline" or "verify".',
  );
}

const persistenceDescribe = enabled ? describe : describe.skip;
const baselinePath = resolve(
  __dirname,
  "../../../test-logs/production-persistence-baseline.json",
);

function getUserId(): number {
  const configuredUserId = process.env.SMOKE_TEST_USER_ID ?? "1";

  if (!/^[1-9]\d*$/.test(configuredUserId)) {
    throw new Error("SMOKE_TEST_USER_ID must be a positive integer.");
  }

  const userId = Number(configuredUserId);

  if (!Number.isSafeInteger(userId)) {
    throw new Error("SMOKE_TEST_USER_ID must be a safe integer.");
  }

  return userId;
}

async function captureSnapshot(userId: number): Promise<PersistenceSnapshot> {
  const [venuesResponse, eventsResponse, bookingsResponse] =
    await Promise.all([
      getJson<VenueRecord[]>("/venues"),
      getJson<EventRecord[]>("/events"),
      getJson<BookingRecord[]>(`/users/${userId}/bookings`),
    ]);

  expect(venuesResponse.status).toBe(200);
  expect(eventsResponse.status).toBe(200);
  expect(bookingsResponse.status).toBe(200);

  expect(Array.isArray(venuesResponse.body)).toBe(true);
  expect(Array.isArray(eventsResponse.body)).toBe(true);
  expect(Array.isArray(bookingsResponse.body)).toBe(true);

  const venues = venuesResponse.body
    .map(({ id, name, address, venue_type }) => ({
      id,
      name,
      address,
      venue_type,
    }))
    .sort((a, b) => a.id - b.id);

  const events = eventsResponse.body
    .map(({ id, name, venue_id, start_time, end_time, capacity }) => ({
      id,
      name,
      venue_id,
      start_time,
      end_time,
      capacity,
    }))
    .sort((a, b) => a.id - b.id);

  const bookings = bookingsResponse.body
    .map(
      ({
        id,
        user_id,
        event_id,
        status,
        created_at,
        cancelled_at,
      }) => ({
        id,
        user_id,
        event_id,
        status,
        created_at,
        cancelled_at,
      }),
    )
    .sort((a, b) => a.id - b.id);

  expect(venues.length).toBeGreaterThan(0);
  expect(events.length).toBeGreaterThan(0);
  expect(bookings.length).toBeGreaterThan(0);

  return { venues, events, bookings };
}

jest.setTimeout(60_000);

persistenceDescribe("Production persistence verification", () => {
  const userId = getUserId();

  if (mode !== "baseline" && mode !== "verify") {
    it.skip("requires an explicit production persistence mode", () => {});
  }

  if (mode === "baseline") {
    it("captures the current production data baseline", async () => {
      const snapshot = await captureSnapshot(userId);

      const baseline: PersistenceBaseline = {
        schemaVersion: 1,
        capturedAt: new Date().toISOString(),
        userId,
        snapshot,
      };

      await mkdir(dirname(baselinePath), { recursive: true });
      await writeFile(
        baselinePath,
        `${JSON.stringify(baseline, null, 2)}\n`,
        "utf8",
      );

      console.log(`Production persistence baseline saved: ${baselinePath}`);
      console.log(
        `Captured ${snapshot.venues.length} venues, ` +
          `${snapshot.events.length} events, and ` +
          `${snapshot.bookings.length} bookings.`,
      );
    });
  }

  if (mode === "verify") {
    it("preserves the exact production records across the lifecycle event", async () => {
      const rawBaseline = await readFile(baselinePath, "utf8");
      const baseline = JSON.parse(rawBaseline) as PersistenceBaseline;

      expect(baseline.schemaVersion).toBe(1);
      expect(baseline.userId).toBe(userId);

      const currentSnapshot = await captureSnapshot(userId);

      expect(currentSnapshot).toEqual(baseline.snapshot);
    });
  }
});
