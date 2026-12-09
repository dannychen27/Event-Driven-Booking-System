import type { QueryExecutor } from "../../utils/testHelpers";

export const mockUserExists = (
    client: QueryExecutor,
    userId: number,
) => {
    client.query.mockResolvedValueOnce({
        rows: [{ id: userId }],
    });
};


export const mockUserDoesNotExist = (db: QueryExecutor) => {
    db.query.mockResolvedValueOnce({
        rows: [],
    });
};

