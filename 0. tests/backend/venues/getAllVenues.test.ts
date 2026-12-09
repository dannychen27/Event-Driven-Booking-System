import { VenuesService } from "../../../4. backend/src/venues/venues.service";
import { asDatabaseService, createMockQuery, type QueryExecutor } from "../../utils/testHelpers";

import { ALL_VENUES_FIXTURE } from "../fixtures/shared/sharedTestFixtures";

describe("VenuesService.getAllVenues", () => {
    it("should return all venues", async () => {
        const db: QueryExecutor = {
            query: createMockQuery().mockResolvedValueOnce({
                rows: ALL_VENUES_FIXTURE,
            }),
        };

        const service = new VenuesService(asDatabaseService(db));

        const result = await service.getAllVenues();

        expect(result).toEqual(ALL_VENUES_FIXTURE);
        expect(db.query.mock.calls).toHaveLength(1);
    });

    it("should return an empty array when there are no venues", async () => {
        const db: QueryExecutor = {
            query: createMockQuery().mockResolvedValueOnce({
                rows: [],
            }),
        };

        const service = new VenuesService(asDatabaseService(db));

        const result = await service.getAllVenues();

        expect(result).toEqual([]);
        expect(db.query.mock.calls).toHaveLength(1);
    });
});

