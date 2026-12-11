import type { PoolClient } from "pg";
import type { DatabaseService } from "../../4. backend/src/database/database.service";

type QueryExecutor = {
    query: jest.Mock;
};

type MutableTransactionDatabase = {
    transaction?: jest.Mock;
};

export type MockQueryResult = {
    rows: unknown[];
};

export type MockQuery = jest.Mock<
    Promise<MockQueryResult>,
    [sql: string, params?: unknown[]]
>;

export const createMockQuery = (): MockQuery =>
    jest.fn<Promise<MockQueryResult>, [sql: string, params?: unknown[]]>();

export type MockTransactionClient = {
    query: MockQuery;
};

export type TransactionCallback = (
    client: PoolClient,
) => Promise<unknown>;

export type TransactionDatabase = {
    transaction: jest.Mock<
        Promise<unknown>,
        [callback: TransactionCallback]
    >;
};

export type ReadOnlyTransactionCallback = (
    client: PoolClient,
) => Promise<unknown>;

export type ReadOnlyTransactionDatabase = {
    readOnlyTransaction: jest.Mock<
        Promise<unknown>,
        [callback: ReadOnlyTransactionCallback]
    >;
};

/**
 * Bridges a lightweight Jest query mock to the production DatabaseService
 * constructor type. This is a test-only adapter; it does not alter runtime behavior.
 */
export const asDatabaseService = (
    mock:
        | QueryExecutor
        | TransactionDatabase
        | ReadOnlyTransactionDatabase,
): DatabaseService => mock as unknown as DatabaseService;
export const expectNthQuery = (
    queryExecutor: QueryExecutor,
    queryNumber: number,
    sqlFragment: string,
    params?: unknown[],
) => {
    expect(queryExecutor.query).toHaveBeenNthCalledWith(
        queryNumber,
        expect.stringContaining(sqlFragment),
        ...(params === undefined ? [] : [params]),
    );
};


export const mockTransaction = (
    db: MutableTransactionDatabase,
    client: PoolClient,
) => {
    db.transaction = jest.fn(
        async <T>(callback: (client: PoolClient) => Promise<T>): Promise<T> => {
            return callback(client);
        },
    );
};

