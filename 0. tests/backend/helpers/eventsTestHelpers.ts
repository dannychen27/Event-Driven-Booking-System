import { mossParkEspressoFixture } from "../fixtures/venues/venueFixtures";
import type { QueryExecutor } from "../../utils/testHelpers";


export const mockEventExists = (
    client: QueryExecutor,
    eventId: number,
    capacity = 10,
    startTime = "2026-09-10T10:00:00Z",
    endTime = "2026-09-10T11:00:00Z",
) => {
    client.query.mockResolvedValueOnce({
        rows: [
            {
                id: eventId,
                start_time: startTime,
                end_time: endTime,
                capacity,
            },
        ],
    });
};


export const mockEventDoesNotExist = (client: QueryExecutor) => {
    client.query.mockResolvedValueOnce({
        rows: [],
    });
};


export const mockGetAllEvents = (
    client: QueryExecutor,
    events: unknown[],
) => {
    client.query.mockResolvedValueOnce({
        rows: events,
    });
};


export const mockGetEvent = (
    db: QueryExecutor,
    eventId: number,
    capacity = 10,
    startTime = "2026-09-10T10:00:00Z",
    endTime = "2026-09-10T11:00:00Z",
) => {
    db.query.mockResolvedValueOnce({
        rows: [
            {
                id: eventId,
                ...mossParkEspressoFixture,
                start_time: startTime,
                end_time: endTime,
                capacity,
            },
        ],
    });
};


export const mockAvailability = (
    db: QueryExecutor,
    capacity: number,
    booked: number,
    available: number,
) => {
    db.query.mockResolvedValueOnce({
        rows: [
            {
                capacity,
                booked,
                available,
            },
        ],
    });
};

