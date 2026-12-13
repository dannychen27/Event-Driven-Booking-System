import type { QueryExecutor } from "../../utils/testHelpers";

export const mockVenueDoesNotExist = (db: QueryExecutor) => {
    db.query.mockResolvedValueOnce({
        rows: [],
    });
};


export const mockGetAllVenues = (
    db: QueryExecutor,
    venues: unknown[],
) => {
    db.query.mockResolvedValueOnce({
        rows: venues,
    });
};


export const mockGetVenue = (
    db: QueryExecutor,
    venue: unknown,
) => {
    db.query.mockResolvedValueOnce({
        rows: [venue],
    });
};

