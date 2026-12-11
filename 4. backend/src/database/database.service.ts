import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Pool, PoolClient, QueryResult } from 'pg';

import { rollbackTransactionSafely } from './database-transaction.helper';

export class AdvisoryLockUnavailableError extends Error {
	constructor(lockKey: string) {
		super(`Advisory lock ${lockKey} is already held.`);
		this.name = 'AdvisoryLockUnavailableError';
	}
}

@Injectable()
export class DatabaseService implements OnModuleDestroy {
	private readonly pool: Pool;

	constructor() {
		const databaseUrl = process.env.DATABASE_URL?.trim();
		const poolMax = Number(process.env.DB_POOL_MAX ?? 5);

		if (!Number.isInteger(poolMax) || poolMax < 1 || poolMax > 20) {
			throw new Error('DB_POOL_MAX must be an integer between 1 and 20.');
		}

		if (databaseUrl) {
			let sslMode: string | null;

			try {
				const connectionUrl = new URL(databaseUrl);

				if (
					connectionUrl.protocol !== 'postgres:' &&
					connectionUrl.protocol !== 'postgresql:'
				) {
					throw new Error('Unsupported database URL protocol.');
				}

				sslMode = connectionUrl.searchParams.get('sslmode');
			} catch {
				throw new Error(
					'DATABASE_URL must be a valid PostgreSQL connection URL.',
				);
			}

			if (!['require', 'verify-ca', 'verify-full'].includes(sslMode ?? '')) {
				throw new Error(
					'DATABASE_URL must explicitly require TLS using sslmode=require, verify-ca, or verify-full.',
				);
			}

			this.pool = new Pool({
				connectionString: databaseUrl,
				max: poolMax,
			});

			return;
		}

		const database = process.env.DB_NAME?.trim();
		const user = process.env.DB_USER?.trim();

		if (!database) {
			throw new Error(
				'DB_NAME must be explicitly configured. Refusing to connect without a database name.',
			);
		}

		if (!user) {
			throw new Error(
				'DB_USER must be explicitly configured. Refusing to connect without a database user.',
			);
		}

		const configuredPort = process.env.DB_PORT;
		const port =
			configuredPort === undefined
				? 5432
				: /^\d+$/.test(configuredPort.trim())
					? Number(configuredPort.trim())
					: NaN;

		if (!Number.isInteger(port) || port < 1 || port > 65535) {
			throw new Error('DB_PORT must be an integer between 1 and 65535.');
		}

		if (
			process.env.NODE_ENV === 'production' &&
			process.env.DB_SSL !== 'true'
		) {
			throw new Error(
				'DB_SSL must be set to true in production when using discrete database configuration.',
			);
		}

		this.pool = new Pool({
			host: process.env.DB_HOST || 'localhost',
			port,
			database,
			user,
			password: process.env.DB_PASSWORD,
			max: poolMax,
			ssl:
				process.env.DB_SSL === 'true'
					? { rejectUnauthorized: true }
					: undefined,
		});
	}

	query<T extends Record<string, unknown> = Record<string, unknown>>(
		text: string,
		params?: unknown[],
	): Promise<QueryResult<T>> {
		return this.pool.query<T>(text, params);
	}

	async withAdvisoryLock<T>(
		lockKey: string,
		callback: (client: PoolClient) => Promise<T>,
	): Promise<T> {
		if (!/^-?\\d+$/.test(lockKey)) {
			throw new Error('Advisory lock key must be a decimal integer string.');
		}

		const client = await this.pool.connect();
		let lockAttempted = false;
		let lockAcquired = false;
		let discardConnection = false;
		let cleanupError: unknown;
		let cleanupFailed = false;
		let operationError: unknown;
		let operationFailed = false;
		let result!: T;

		try {
			lockAttempted = true;

			const lockResult = await client.query<{ acquired: boolean }>(
				'SELECT pg_try_advisory_lock($1::bigint) AS acquired',
				[lockKey],
			);

			if (lockResult.rows[0]?.acquired !== true) {
				throw new AdvisoryLockUnavailableError(lockKey);
			}

			lockAcquired = true;
			result = await callback(client);
		} catch (error) {
			operationFailed = true;
			operationError = error;

			if (
				lockAttempted &&
				!lockAcquired &&
				!(error instanceof AdvisoryLockUnavailableError)
			) {
				discardConnection = true;
				cleanupError = error;
			}
		}

		if (lockAcquired) {
			try {
				const unlockResult = await client.query<{ unlocked: boolean }>(
					'SELECT pg_advisory_unlock($1::bigint) AS unlocked',
					[lockKey],
				);

				if (unlockResult.rows[0]?.unlocked !== true) {
					throw new Error(
						`Failed to release advisory lock ${lockKey}; the connection will be discarded.`,
					);
				}
			} catch (error) {
				discardConnection = true;
				cleanupFailed = true;
				cleanupError = error;
			}
		}

		if (discardConnection) {
			client.release(
				cleanupError instanceof Error
					? cleanupError
					: new Error('Advisory lock connection state is uncertain.'),
			);
		} else {
			client.release();
		}

		if (operationFailed) {
			throw operationError;
		}

		if (cleanupFailed) {
			throw cleanupError;
		}

		return result;
	}

	async transaction<T>(
		callback: (client: PoolClient) => Promise<T>,
	): Promise<T> {
		const client = await this.pool.connect();

		try {
			await client.query('BEGIN');

			const result = await callback(client);

			await client.query('COMMIT');

			return result;
		} catch (error) {
			await rollbackTransactionSafely(client);
			throw error;
		} finally {
			client.release();
		}
	}

	async readOnlyTransaction<T>(
		callback: (client: PoolClient) => Promise<T>,
	): Promise<T> {
		const client = await this.pool.connect();

		try {
			await client.query('BEGIN READ ONLY');

			const result = await callback(client);

			await client.query('ROLLBACK');

			return result;
		} catch (error) {
			await rollbackTransactionSafely(client);
			throw error;
		} finally {
			client.release();
		}
	}

	async onModuleDestroy(): Promise<void> {
		await this.pool.end();
	}
}
