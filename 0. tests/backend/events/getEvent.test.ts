import { EventsService } from "../../../4. backend/src/events/events.service";
import { EVENT_NOT_FOUND_MESSAGE } from "../fixtures/shared/errorMessageFixtures";
import {
    mockEventDoesNotExist,
    mockGetEvent
} from "../helpers/eventsTestHelpers";
import { asDatabaseService, createMockQuery, expectNthQuery, type QueryExecutor } from "../../utils/testHelpers";
import { MOSS_PARK_ESPRESSO_EVENT_FIXTURE } from "../fixtures/events/eventFixtures";


describe("EventsService.getEvent", () => {
    let service: EventsService;
    let db: QueryExecutor;

    beforeEach(() => {
        db = {
            query: createMockQuery(),
        };

        service = new EventsService(asDatabaseService(db));
    });

    it("should return the requested event", async () => {
        mockGetEvent(db, 1);

        const result = await service.getEvent(1);

        const expectedEvent = (({ attendee_count, ...event }) => {
            void attendee_count;
            return event;
        })(MOSS_PARK_ESPRESSO_EVENT_FIXTURE);

        expect(result).toEqual(expectedEvent);

        expect(db.query.mock.calls).toHaveLength(1);
        expectNthQuery(db, 1, "JOIN venues", [1]);
        expectNthQuery(db, 1, "v.name AS venue_name", [1]);
        expectNthQuery(db, 1, "v.address AS venue_address", [1]);
    });

    it("should reject the request when the event does not exist", async () => {
        mockEventDoesNotExist(db);

        await expect(service.getEvent(999))
            .rejects.toThrow(EVENT_NOT_FOUND_MESSAGE);

        expect(db.query.mock.calls).toHaveLength(1);
        expectNthQuery(db, 1, "FROM events", [999]);
    });
});

