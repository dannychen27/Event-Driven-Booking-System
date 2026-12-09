import type { QueryExecutor } from "../../utils/testHelpers";

const createBookingRow = (
    bookingId: number,
    userId: number,
    eventId: number,
) => ({
    id: bookingId,
    user_id: userId,
    event_id: eventId,
    created_at: "2026-09-05T20:00:00Z",
    cancelled_at: null,
    status: "confirmed",
});

export const mockBookingExists = (
    client: QueryExecutor,
    bookingId: number,
    userId: number,
    eventId: number,
) => {
    client.query.mockResolvedValueOnce({
        rows: [createBookingRow(bookingId, userId, eventId)],
    });
};


export const mockBookingDoesNotExist = (client: QueryExecutor) => {
    client.query.mockResolvedValueOnce({
        rows: [],
    });
};


export const mockNoDuplicateBooking = (client: QueryExecutor) => {
    client.query.mockResolvedValueOnce({
        rows: [],
    });
};


export const mockDuplicateBooking = (
    client: QueryExecutor,
    bookingId: number,
) => {
    client.query.mockResolvedValueOnce({
        rows: [{ id: bookingId }],
    });
};


export const mockBookingCount = (
    client: QueryExecutor,
    count: number,
    holdCount: number = 0,
) => {
    client.query.mockResolvedValueOnce({
        rows: [{
            booking_count: String(count),
            hold_count: String(holdCount),
        }],
    });
};


export const mockNoActiveHold = (client: QueryExecutor) => {
    client.query.mockResolvedValueOnce({
        rows: [],
    });
};


export const mockNoHoldScheduleConflict = (client: QueryExecutor) => {
    client.query.mockResolvedValueOnce({
        rows: [],
    });
};


export const mockNoScheduleConflict = (client: QueryExecutor) => {
    client.query.mockResolvedValueOnce({
        rows: [],
    });
};


export const mockScheduleConflict = (
    client: QueryExecutor,
    eventId: number,
) => {
    client.query.mockResolvedValueOnce({
        rows: [{ event_id: eventId }],
    });
};


export const mockInsertedBooking = (
    client: QueryExecutor,
    bookingId: number,
    userId: number,
    eventId: number,
) => {
    client.query.mockResolvedValueOnce({
        rows: [createBookingRow(bookingId, userId, eventId)],
    });
};


export const mockCancelledBooking = (
    client: QueryExecutor,
    bookingId: number,
    userId: number,
    eventId: number,
) => {
    client.query.mockResolvedValueOnce({
        rows: [{
            ...createBookingRow(bookingId, userId, eventId),
            cancelled_at: "2026-09-06T12:34:56.000Z",
            status: "cancelled",
        }],
    });
};


export const mockBookingHistory = (
    db: QueryExecutor,
    bookings: unknown[],
) => {
    db.query.mockResolvedValueOnce({
        rows: bookings,
    });
};

