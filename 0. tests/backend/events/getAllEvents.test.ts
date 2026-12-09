import { EventsService } from "../../../4. backend/src/events/events.service";
import { expectNthQuery } from "../../utils/testHelpers";
import { mockGetAllEvents } from "../helpers/eventsTestHelpers";
import { asDatabaseService, createMockQuery, type QueryExecutor } from "../../utils/testHelpers";
import { allEventsFixture } from "../fixtures/events/eventFixtures";


describe("EventsService.getAllEvents", () => {
    let service: EventsService;
    let db: QueryExecutor;

    beforeEach(() => {
        db = {
            query: createMockQuery(),
        };

        service = new EventsService(asDatabaseService(db));
    });

    it("should return all events", async () => {
        mockGetAllEvents(db, allEventsFixture);

        const result = await service.getAllEvents();

        expect(result).toEqual(allEventsFixture);
        expect(db.query.mock.calls).toHaveLength(1);

        for (const column of [
            "e.id",
            "e.name",
            "e.description",
            "e.venue_id",
            "e.start_time",
            "e.end_time",
            "e.capacity",
            "e.image_url",
        ]) {
            expectNthQuery(db, 1, column);
        }
        expect(db.query.mock.calls[0][0]).not.toContain("e.*");
        expectNthQuery(db, 1, "JOIN venues");
        expectNthQuery(db, 1, "v.name AS venue_name");
        expectNthQuery(db, 1, "v.address AS venue_address");
        expectNthQuery(db, 1, "COALESCE(booking_counts.attendee_count, 0)::int AS attendee_count");
        expectNthQuery(db, 1, "FROM bookings");
        expectNthQuery(db, 1, "GROUP BY event_id");
        expect(db.query.mock.calls[0][0]).not.toContain("booking_holds");
    });

    it("returns an empty array when there are no events", async () => {
        const db: QueryExecutor = {
            query: createMockQuery().mockResolvedValueOnce({
                rows: [],
            }),
        };

        const service = new EventsService(asDatabaseService(db));

        const result = await service.getAllEvents();

        expect(result).toEqual([]);
        expect(db.query.mock.calls).toHaveLength(1);
    });
});

