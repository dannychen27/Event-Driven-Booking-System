import { Logger } from "@nestjs/common";
import { BookingHoldExpirationService } from "../../../4. backend/src/bookings/booking-hold-expiration.service";
import { BOOKING_HOLD_EXPIRATION_BATCH_SIZE } from "../../../4. backend/src/constants/bookings.constants";
import { asDatabaseService, createMockQuery, type QueryExecutor } from "../../utils/testHelpers";


describe("BookingHoldExpirationService", () => {
    let service: BookingHoldExpirationService;
    let db: QueryExecutor;
    let logSpy: jest.SpyInstance;
    let errorSpy: jest.SpyInstance;
    let originalNodeEnv: string | undefined;

    beforeEach(() => {
        originalNodeEnv = process.env.NODE_ENV;
        db = {
            query: createMockQuery().mockResolvedValue({ rows: [] }),
        };

        service = new BookingHoldExpirationService(asDatabaseService(db));

        logSpy = jest.spyOn(Logger.prototype, "log")
            .mockImplementation(() => undefined);

        errorSpy = jest.spyOn(Logger.prototype, "error")
            .mockImplementation(() => undefined);
    });

    afterEach(() => {
        if (originalNodeEnv === undefined) {
            delete process.env.NODE_ENV;
        } else {
            process.env.NODE_ENV = originalNodeEnv;
        }

        jest.restoreAllMocks();
    });

    it("should expire eligible holds using a bounded, concurrency-safe query", async () => {
        process.env.NODE_ENV = "production";
        db.query.mockResolvedValueOnce({
            rows: [{ id: 1 }, { id: 2 }],
        });

        await service.expireExpiredHolds();

        expect(db.query).toHaveBeenCalledTimes(1);

        expect(db.query).toHaveBeenCalledWith(
            expect.any(String),
            [BOOKING_HOLD_EXPIRATION_BATCH_SIZE],
        );

        const query = db.query.mock.calls[0][0];

        expect(query).toMatch(/WHERE status = 'active'\s+AND expires_at <= clock_timestamp\(\)/i);
        expect(query).toMatch(/ORDER BY expires_at ASC, id ASC/i);
        expect(query).toMatch(/LIMIT \$1\s+FOR UPDATE SKIP LOCKED/i);
        expect(query).toMatch(/UPDATE booking_holds AS bh\s+SET status = 'expired'/i);
        expect(query).toMatch(/RETURNING bh\.id/i);
        expect(logSpy).toHaveBeenCalledWith("Expired 2 booking hold(s).",);
    });

    it("should suppress successful expiration logs in test mode", async () => {
        const originalNodeEnv = process.env.NODE_ENV;
        process.env.NODE_ENV = "test";

        try {
            db.query.mockResolvedValueOnce({
                rows: [{ id: 1 }, { id: 2 }],
            });

            await service.expireExpiredHolds();

            expect(db.query).toHaveBeenCalledTimes(1);
            expect(logSpy).not.toHaveBeenCalled();
        } finally {
            if (originalNodeEnv === undefined) {
                delete process.env.NODE_ENV;
            } else {
                process.env.NODE_ENV = originalNodeEnv;
            }
        }
    });

    it("should not log when no expired holds are found", async () => {
        await service.expireExpiredHolds();

        expect(db.query).toHaveBeenCalledTimes(1);
        expect(logSpy).not.toHaveBeenCalled();
    });

    it("should log database errors without crashing the scheduled task", async () => {
        db.query.mockRejectedValueOnce(new Error("Database unavailable"));

        await expect(service.expireExpiredHolds()).resolves.toBeUndefined();

        expect(errorSpy).toHaveBeenCalledWith(
            "Failed to expire booking holds",
            expect.stringContaining("Database unavailable")
        );
    });
});
