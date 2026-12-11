import type { QueryResult } from "pg";
import { Logger } from "@nestjs/common";
import { DatabaseService } from "../../../4. backend/src/database/database.service";

jest.mock("../../../4. backend/node_modules/pg", () => ({
    Pool: jest.fn(),
}));

const MockPool = jest.requireMock<{ Pool: jest.Mock }>(
    "../../../4. backend/node_modules/pg",
).Pool;


describe("DatabaseService", () => {
    let service: DatabaseService;
    let mockPool: {
        query: jest.Mock;
        connect: jest.Mock;
        end: jest.Mock;
    };
    let mockClient: {
        query: jest.Mock;
        release: jest.Mock;
    };

    const originalEnv = process.env;

    beforeEach(() => {
        jest.clearAllMocks();

        process.env = {
            ...originalEnv,
            DB_NAME: "booking_system_test",
            DB_HOST: "localhost",
            DB_PORT: "5432",
            DB_USER: "test_user",
            DB_PASSWORD: "test_password",
            DATABASE_URL: "",
            DB_SSL: "false",
            DB_POOL_MAX: "5",
        };

        mockClient = {
            query: jest.fn(),
            release: jest.fn(),
        };

        mockPool = {
            query: jest.fn(),
            connect: jest.fn().mockResolvedValue(mockClient),
            end: jest.fn().mockResolvedValue(undefined),
        };

        MockPool.mockImplementation(() => mockPool);
    });

    afterEach(() => {
        process.env = originalEnv;
    });

    describe("constructor", () => {
        it("should reject a missing DB_NAME", () => {
            delete process.env.DB_NAME;

            expect(() => new DatabaseService()).toThrow("DB_NAME must be explicitly configured.");
            expect(MockPool).not.toHaveBeenCalled();
        });

        it("should reject a missing DB_USER", () => {
            delete process.env.DB_USER;

            expect(() => new DatabaseService()).toThrow(
                "DB_USER must be explicitly configured."
            );
            expect(MockPool).not.toHaveBeenCalled();
        });

        it("should reject a blank DB_USER", () => {
            process.env.DB_USER = "   ";

            expect(() => new DatabaseService()).toThrow(
                "DB_USER must be explicitly configured."
            );
            expect(MockPool).not.toHaveBeenCalled();
        });

        it("should reject a blank DB_NAME", () => {
            process.env.DB_NAME = "   ";

            expect(() => new DatabaseService()).toThrow("DB_NAME must be explicitly configured.",);
            expect(MockPool).not.toHaveBeenCalled();
        });

        it("should create a pool with configured connection options", () => {
            service = new DatabaseService();

            expect(MockPool).toHaveBeenCalledWith({
                host: "localhost",
                port: 5432,
                database: "booking_system_test",
                user: "test_user",
                password: "test_password",
                max: 5,
                ssl: undefined,
            });

            expect(service).toBeInstanceOf(DatabaseService);
        });

        it("should use default host and port when optional variables are absent", () => {
            delete process.env.DB_HOST;
            delete process.env.DB_PORT;
            delete process.env.DB_PASSWORD;

            service = new DatabaseService();

            expect(MockPool).toHaveBeenCalledWith({
                host: "localhost",
                port: 5432,
                database: "booking_system_test",
                user: "test_user",
                password: undefined,
                max: 5,
                ssl: undefined,
            });
        });

        it("should configure SSL when DB_SSL is enabled", () => {
            process.env.DB_SSL = "true";

            service = new DatabaseService();

            expect(MockPool).toHaveBeenCalledWith(
                expect.objectContaining({
                    ssl: { rejectUnauthorized: true },
                }),
            );
        });

        it("should reject DB_SSL=false in production discrete configuration", () => {
            process.env.NODE_ENV = "production";
            process.env.DB_SSL = "false";

            expect(() => new DatabaseService()).toThrow(
                "DB_SSL must be set to true in production when using discrete database configuration.",
            );
            expect(MockPool).not.toHaveBeenCalled();
        });

        it("should reject a missing DB_SSL setting in production discrete configuration", () => {
            process.env.NODE_ENV = "production";
            delete process.env.DB_SSL;

            expect(() => new DatabaseService()).toThrow(
                "DB_SSL must be set to true in production when using discrete database configuration.",
            );
            expect(MockPool).not.toHaveBeenCalled();
        });

        it("should allow DB_SSL=true in production discrete configuration", () => {
            process.env.NODE_ENV = "production";
            process.env.DB_SSL = "true";

            service = new DatabaseService();

            expect(MockPool).toHaveBeenCalledWith(
                expect.objectContaining({
                    ssl: { rejectUnauthorized: true },
                }),
            );
            expect(service).toBeInstanceOf(DatabaseService);
        });

        it.each(["", " ", "0", "65536", "-1", "1.5", "invalid", "5e3"])(
            "should reject an invalid database port: %s",
            (port) => {
                process.env.DB_PORT = port;

                expect(() => new DatabaseService()).toThrow(
                    "DB_PORT must be an integer between 1 and 65535.",
                );
                expect(MockPool).not.toHaveBeenCalled();
            },
        );

        it("should accept the minimum valid database port", () => {
            process.env.DB_PORT = "1";

            service = new DatabaseService();

            expect(MockPool).toHaveBeenCalledWith(
                expect.objectContaining({ port: 1 }),
            );
            expect(service).toBeInstanceOf(DatabaseService);
        });

        it("should accept the maximum valid database port", () => {
            process.env.DB_PORT = "65535";

            service = new DatabaseService();

            expect(MockPool).toHaveBeenCalledWith(
                expect.objectContaining({ port: 65535 }),
            );
            expect(service).toBeInstanceOf(DatabaseService);
        });

        it("should use a configured pool size", () => {
            process.env.DB_POOL_MAX = "3";

            service = new DatabaseService();

            expect(MockPool).toHaveBeenCalledWith(
                expect.objectContaining({ max: 3 }),
            );
        });

        it.each(["0", "21", "1.5", "invalid"])(
            "should reject an invalid pool size: %s",
            (poolMax) => {
                process.env.DB_POOL_MAX = poolMax;

                expect(() => new DatabaseService()).toThrow(
                    "DB_POOL_MAX must be an integer between 1 and 20.",
                );
                expect(MockPool).not.toHaveBeenCalled();
            },
        );

        it("should create a pool using a TLS PostgreSQL connection URL", () => {
            const connectionString =
                "postgresql://test_user:" + "test_password@localhost:5432/booking_system_test?sslmode=require";

            process.env.DATABASE_URL = connectionString;
            delete process.env.DB_NAME;
            delete process.env.DB_USER;

            service = new DatabaseService();

            expect(MockPool).toHaveBeenCalledWith({
                connectionString,
                max: 5,
            });
            expect(service).toBeInstanceOf(DatabaseService);
        });

        it("should reject a DATABASE_URL without an explicit TLS mode", () => {
            process.env.DATABASE_URL =
                "postgresql://test_user:" + "test_password@localhost:5432/booking_system_test";

            expect(() => new DatabaseService()).toThrow(
                "DATABASE_URL must explicitly require TLS",
            );
            expect(MockPool).not.toHaveBeenCalled();
        });

        it("should reject a DATABASE_URL with an unsupported protocol", () => {
            process.env.DATABASE_URL = "mysql://localhost/test";

            expect(() => new DatabaseService()).toThrow(
                "DATABASE_URL must be a valid PostgreSQL connection URL.",
            );
            expect(MockPool).not.toHaveBeenCalled();
        });

        it("should reject a malformed DATABASE_URL", () => {
            process.env.DATABASE_URL = "not a valid URL";

            expect(() => new DatabaseService()).toThrow(
                "DATABASE_URL must be a valid PostgreSQL connection URL.",
            );
            expect(MockPool).not.toHaveBeenCalled();
        });
    });

    describe("query", () => {
        beforeEach(() => {
            service = new DatabaseService();
        });

        it("should delegate queries and parameters to the pool", async () => {
            const result = { rows: [{ id: 1 }] } as unknown as QueryResult;

            mockPool.query.mockResolvedValue(result);

            await expect(service.query("SELECT * FROM events WHERE id = $1", [1]))
                .resolves.toBe(result);

            expect(mockPool.query).toHaveBeenCalledWith(
                "SELECT * FROM events WHERE id = $1",
                [1]
            );
        });

        it("should propagate pool query failures", async () => {
            const error = new Error("Database query failed");

            mockPool.query.mockRejectedValue(error);

            await expect(
                service.query("SELECT * FROM events"),
            ).rejects.toBe(error);
        });
    });

    describe("transaction", () => {
        beforeEach(() => {
            service = new DatabaseService();
            mockClient.query.mockResolvedValue({ rows: [] });
        });

        it("should commit a successful transaction and return its result", async () => {
            const callbackResult = { bookingId: 42 };
            const callback = jest.fn().mockResolvedValue(callbackResult);

            await expect(service.transaction(callback)).resolves.toBe(
                callbackResult,
            );

            expect(mockPool.connect).toHaveBeenCalledTimes(1);
            expect(mockClient.query.mock.calls).toEqual([ ["BEGIN"], ["COMMIT"] ]);
            expect(callback).toHaveBeenCalledWith(mockClient);
            expect(mockClient.release).toHaveBeenCalledTimes(1);
        });

        it("should roll back when the transaction callback fails", async () => {
            const error = new Error("Booking operation failed");
            const callback = jest.fn().mockRejectedValue(error);

            await expect(service.transaction(callback)).rejects.toBe(error);

            expect(mockClient.query.mock.calls).toEqual([ ["BEGIN"], ["ROLLBACK"] ]);
            expect(mockClient.release).toHaveBeenCalledTimes(1);
        });

        it("should roll back when COMMIT fails", async () => {
            const error = new Error("Commit failed");

            mockClient.query
                .mockResolvedValueOnce({ rows: [] })
                .mockRejectedValueOnce(error)
                .mockResolvedValueOnce({ rows: [] });

            const callback = jest.fn().mockResolvedValue("result");

            await expect(service.transaction(callback)).rejects.toBe(error);

            expect(mockClient.query.mock.calls).toEqual([ ["BEGIN"], ["COMMIT"], ["ROLLBACK"] ]);
            expect(mockClient.release).toHaveBeenCalledTimes(1);
        });

        it("should release the client when BEGIN fails", async () => {
            const error = new Error("Transaction start failed");

            mockClient.query.mockRejectedValueOnce(error);

            const callback = jest.fn();

            await expect(service.transaction(callback)).rejects.toBe(error);

            expect(callback).not.toHaveBeenCalled();
            expect(mockClient.release).toHaveBeenCalledTimes(1);
        });

        it("should preserve the original error when ROLLBACK also fails", async () => {
            const originalError = new Error("Booking operation failed");
            const rollbackError = new Error("Rollback failed");

            const loggerSpy = jest
                .spyOn(Logger.prototype, "error")
                .mockImplementation();

            mockClient.query
                .mockResolvedValueOnce({ rows: [] })
                .mockRejectedValueOnce(rollbackError);

            const callback = jest.fn().mockRejectedValue(originalError);

            await expect(service.transaction(callback)).rejects.toBe(originalError);

            expect(mockClient.release).toHaveBeenCalledTimes(1);

            expect(loggerSpy).toHaveBeenCalledWith(
                "Transaction rollback failed",
                rollbackError.stack,
            );

            loggerSpy.mockRestore();
        });
    });

    describe("readOnlyTransaction", () => {
        beforeEach(() => {
            service = new DatabaseService();
            mockClient.query.mockResolvedValue({ rows: [] });
        });

        it("should roll back a successful read-only transaction and return its result", async () => {
            const callbackResult = { total: 12 };
            const callback = jest.fn().mockResolvedValue(callbackResult);

            await expect(
                service.readOnlyTransaction(callback),
            ).resolves.toBe(callbackResult);

            expect(mockPool.connect).toHaveBeenCalledTimes(1);
            expect(mockClient.query.mock.calls).toEqual([
                ["BEGIN READ ONLY"],
                ["ROLLBACK"],
            ]);
            expect(callback).toHaveBeenCalledWith(mockClient);
            expect(mockClient.release).toHaveBeenCalledTimes(1);
        });

        it("should roll back when the read-only callback fails", async () => {
            const error = new Error("Read-only operation failed");
            const callback = jest.fn().mockRejectedValue(error);

            await expect(
                service.readOnlyTransaction(callback),
            ).rejects.toBe(error);

            expect(mockClient.query.mock.calls).toEqual([
                ["BEGIN READ ONLY"],
                ["ROLLBACK"],
            ]);
            expect(mockClient.release).toHaveBeenCalledTimes(1);
        });

        it("should release the client when BEGIN READ ONLY fails", async () => {
            const error = new Error("Read-only transaction start failed");
            mockClient.query.mockRejectedValueOnce(error);

            const callback = jest.fn();

            await expect(
                service.readOnlyTransaction(callback),
            ).rejects.toBe(error);

            expect(callback).not.toHaveBeenCalled();
            expect(mockClient.query.mock.calls).toEqual([
                ["BEGIN READ ONLY"],
                ["ROLLBACK"],
            ]);
            expect(mockClient.release).toHaveBeenCalledTimes(1);
        });

        it("should preserve the original error when ROLLBACK also fails", async () => {
            const originalError = new Error("Read-only operation failed");
            const rollbackError = new Error("Rollback failed");

            const loggerSpy = jest
                .spyOn(Logger.prototype, "error")
                .mockImplementation();

            mockClient.query
                .mockResolvedValueOnce({ rows: [] })
                .mockRejectedValueOnce(rollbackError);

            const callback = jest.fn().mockRejectedValue(originalError);

            await expect(
                service.readOnlyTransaction(callback),
            ).rejects.toBe(originalError);

            expect(mockClient.release).toHaveBeenCalledTimes(1);
            expect(loggerSpy).toHaveBeenCalledWith(
                "Transaction rollback failed",
                rollbackError.stack,
            );

            loggerSpy.mockRestore();
        });

        it("should release the client when the final rollback fails", async () => {
            const error = new Error("Final rollback failed");

            mockClient.query
                .mockResolvedValueOnce({ rows: [] })
                .mockRejectedValueOnce(error);

            const callback = jest.fn().mockResolvedValue("result");

            await expect(
                service.readOnlyTransaction(callback),
            ).rejects.toBe(error);

            expect(callback).toHaveBeenCalledWith(mockClient);
            expect(mockClient.release).toHaveBeenCalledTimes(1);
        });
    });

    describe("withAdvisoryLock", () => {
        const lockKey = "72623859790382856";

        beforeEach(() => {
            service = new DatabaseService();
        });

        it("should acquire the lock, pass the dedicated client to the callback, and release the lock", async () => {
            mockClient.query
                .mockResolvedValueOnce({ rows: [{ acquired: true }] })
                .mockResolvedValueOnce({ rows: [{ unlocked: true }] });

            const callback = jest.fn().mockResolvedValue("backfill result");

            await expect(
                service.withAdvisoryLock(lockKey, callback),
            ).resolves.toBe("backfill result");

            expect(mockPool.connect).toHaveBeenCalledTimes(1);
            expect(mockClient.query.mock.calls).toEqual([
                [
                    "SELECT pg_try_advisory_lock($1::bigint) AS acquired",
                    [lockKey],
                ],
                [
                    "SELECT pg_advisory_unlock($1::bigint) AS unlocked",
                    [lockKey],
                ],
            ]);
            expect(callback).toHaveBeenCalledWith(mockClient);
            expect(mockClient.release).toHaveBeenCalledTimes(1);
            expect(mockClient.release).toHaveBeenCalledWith();
        });

        it("should accept negative decimal lock keys", async () => {
            const negativeLockKey = "-72623859790382856";

            mockClient.query
                .mockResolvedValueOnce({ rows: [{ acquired: true }] })
                .mockResolvedValueOnce({ rows: [{ unlocked: true }] });

            const callback = jest.fn().mockResolvedValue("result");

            await expect(
                service.withAdvisoryLock(negativeLockKey, callback),
            ).resolves.toBe("result");

            expect(mockClient.query).toHaveBeenNthCalledWith(
                1,
                "SELECT pg_try_advisory_lock($1::bigint) AS acquired",
                [negativeLockKey],
            );
            expect(mockClient.query).toHaveBeenNthCalledWith(
                2,
                "SELECT pg_advisory_unlock($1::bigint) AS unlocked",
                [negativeLockKey],
            );
            expect(callback).toHaveBeenCalledWith(mockClient);
        });

        it("should reject when another operation already holds the lock", async () => {
            mockClient.query.mockResolvedValueOnce({
                rows: [{ acquired: false }],
            });

            const callback = jest.fn();

            await expect(
                service.withAdvisoryLock(lockKey, callback),
            ).rejects.toThrow("Advisory lock " + lockKey + " is already held.");

            expect(callback).not.toHaveBeenCalled();
            expect(mockClient.query).toHaveBeenCalledTimes(1);
            expect(mockClient.release).toHaveBeenCalledWith();
        });

        it("should release the lock when the callback fails", async () => {
            const callbackError = new Error("Backfill operation failed");

            mockClient.query
                .mockResolvedValueOnce({ rows: [{ acquired: true }] })
                .mockResolvedValueOnce({ rows: [{ unlocked: true }] });

            const callback = jest.fn().mockRejectedValue(callbackError);

            await expect(
                service.withAdvisoryLock(lockKey, callback),
            ).rejects.toBe(callbackError);

            expect(mockClient.query).toHaveBeenCalledTimes(2);
            expect(mockClient.release).toHaveBeenCalledWith();
        });

        it("should discard the connection when lock acquisition fails", async () => {
            const acquisitionError = new Error("Lock query failed");
            mockClient.query.mockRejectedValueOnce(acquisitionError);

            const callback = jest.fn();

            await expect(
                service.withAdvisoryLock(lockKey, callback),
            ).rejects.toBe(acquisitionError);

            expect(callback).not.toHaveBeenCalled();
            expect(mockClient.release).toHaveBeenCalledWith(acquisitionError);
        });

        it("should discard the connection and reject when unlocking fails", async () => {
            const unlockError = new Error("Unlock query failed");

            mockClient.query
                .mockResolvedValueOnce({ rows: [{ acquired: true }] })
                .mockRejectedValueOnce(unlockError);

            const callback = jest.fn().mockResolvedValue("result");

            await expect(
                service.withAdvisoryLock(lockKey, callback),
            ).rejects.toBe(unlockError);

            expect(callback).toHaveBeenCalledWith(mockClient);
            expect(mockClient.release).toHaveBeenCalledWith(unlockError);
        });

        it("should preserve the callback error when unlocking also fails", async () => {
            const callbackError = new Error("Backfill failed");
            const unlockError = new Error("Unlock failed");

            mockClient.query
                .mockResolvedValueOnce({ rows: [{ acquired: true }] })
                .mockRejectedValueOnce(unlockError);

            const callback = jest.fn().mockRejectedValue(callbackError);

            await expect(
                service.withAdvisoryLock(lockKey, callback),
            ).rejects.toBe(callbackError);

            expect(mockClient.release).toHaveBeenCalledWith(unlockError);
        });

        it("should reject a non-decimal lock key without acquiring a connection", async () => {
            await expect(
                service.withAdvisoryLock("not-a-number", jest.fn()),
            ).rejects.toThrow(
                "Advisory lock key must be a decimal integer string.",
            );

            expect(mockPool.connect).not.toHaveBeenCalled();
        });

        it("should discard the connection if PostgreSQL reports that the lock was not released", async () => {
            mockClient.query
                .mockResolvedValueOnce({ rows: [{ acquired: true }] })
                .mockResolvedValueOnce({ rows: [{ unlocked: false }] });

            await expect(
                service.withAdvisoryLock(lockKey, jest.fn().mockResolvedValue("result")),
            ).rejects.toThrow("Failed to release advisory lock");

            expect(mockClient.release).toHaveBeenCalledWith(
                expect.any(Error),
            );
        });
    });

    describe("onModuleDestroy", () => {
        beforeEach(() => {
            service = new DatabaseService();
        });

        it("should close the database pool", async () => {
            await expect(service.onModuleDestroy()).resolves.toBeUndefined();

            expect(mockPool.end).toHaveBeenCalledTimes(1);
        });

        it("should propagate pool shutdown failures", async () => {
            const error = new Error("Pool shutdown failed");

            mockPool.end.mockRejectedValue(error);

            await expect(service.onModuleDestroy()).rejects.toBe(error);
        });
    });
});
