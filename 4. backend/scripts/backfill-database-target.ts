export interface DatabaseTarget {
	host: string;
	port: number;
	database: string;
	display: string;
	configurationSource: 'DATABASE_URL' | 'DB_*';
}

export function getDatabaseTarget(): DatabaseTarget {
	const poolMax = Number(process.env.DB_POOL_MAX ?? 5);

	if (!Number.isInteger(poolMax) || poolMax < 1 || poolMax > 20) {
		throw new Error('DB_POOL_MAX must be an integer between 1 and 20.');
	}

	const databaseUrl = process.env.DATABASE_URL?.trim();

	if (databaseUrl) {
		let parsed: URL;

		try {
			parsed = new URL(databaseUrl);

			if (
				parsed.protocol !== 'postgres:' &&
				parsed.protocol !== 'postgresql:'
			) {
				throw new Error('Unsupported database URL protocol.');
			}
		} catch {
			throw new Error(
				'DATABASE_URL must be a valid PostgreSQL connection URL.',
			);
		}

		const sslMode = parsed.searchParams.get('sslmode');

		if (!['require', 'verify-ca', 'verify-full'].includes(sslMode ?? '')) {
			throw new Error(
				'DATABASE_URL must explicitly require TLS using sslmode=require, verify-ca, or verify-full.',
			);
		}

		let database: string;

		try {
			database = decodeURIComponent(parsed.pathname.slice(1));
		} catch {
			throw new Error(
				'DATABASE_URL must contain a valid URL-encoded database name.',
			);
		}

		if (!database) {
			throw new Error('DATABASE_URL must specify a database name.');
		}

		return {
			host: parsed.hostname,
			port: Number(parsed.port || 5432),
			database,
			display: `${parsed.hostname}:${parsed.port || '5432'}/${database}`,
			configurationSource: 'DATABASE_URL',
		};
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

	if (process.env.NODE_ENV === 'production' && process.env.DB_SSL !== 'true') {
		throw new Error(
			'DB_SSL must be set to true in production when using discrete database configuration.',
		);
	}

	const host = process.env.DB_HOST || 'localhost';

	return {
		host,
		port,
		database,
		display: `${host}:${port}/${database}`,
		configurationSource: 'DB_*',
	};
}

const APPROVED_DATABASE_HOST =
	'ep-late-moon-befw9m1l-pooler.c-9.us-east-2.aws.neon.tech';
const APPROVED_DATABASE_PORT = 5432;
const APPROVED_DATABASE_NAME = 'neondb';

export function isSafeDatabaseTarget(target: DatabaseTarget): boolean {
	return (
		target.configurationSource === 'DATABASE_URL' &&
		target.host.toLowerCase() === APPROVED_DATABASE_HOST &&
		target.port === APPROVED_DATABASE_PORT &&
		target.database.toLowerCase() === APPROVED_DATABASE_NAME &&
		target.database.toLowerCase() !== 'booking_system_showcase'
	);
}

export function assertSafeDatabaseTarget(target: DatabaseTarget): void {
	if (!isSafeDatabaseTarget(target)) {
		throw new Error(
			[
				'Refusing to run the embedding backfill against an unapproved database target.',
				'Only the explicitly approved Neon production endpoint is permitted:',
				`${APPROVED_DATABASE_HOST}:${APPROVED_DATABASE_PORT}/${APPROVED_DATABASE_NAME}`,
				'The booking_system_showcase database is never permitted.',
			].join(' '),
		);
	}
}
