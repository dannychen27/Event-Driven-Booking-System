import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { config as loadEnv } from 'dotenv';
import { NestFactory } from '@nestjs/core';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import {
	assertSafeDatabaseTarget,
	getDatabaseTarget,
	isSafeDatabaseTarget,
} from './backfill-database-target';
import type { DatabaseTarget } from './backfill-database-target';
import { DocumentEmbeddingService } from '../src/ai/document-embedding.service';
import { EventsModule } from '../src/events/events.module';

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
			envFilePath: resolve(process.cwd(), '.env'),
		}),
		EventsModule,
	],
})
class EmbeddingBackfillModule {}

function printUsage(): void {
	console.log(`
Document embedding backfill

Usage:
  npm run backfill:document-embeddings -- --inspect
  npm run backfill:document-embeddings -- --dry-run
  npm run backfill:document-embeddings -- --confirm

Options:
  --inspect   Display the resolved database target without connecting.
  --dry-run   Classify documents using a read-only database transaction.
  --confirm   Explicitly authorize writing event and venue embeddings.
  --help      Display this help message.

The command must be run from the project root.
`);
}

function validateArguments(
	args: string[],
): 'help' | 'inspect' | 'dry-run' | 'run' {
	if (args.includes('--help')) {
		if (args.length !== 1) {
			throw new Error('--help cannot be combined with other arguments.');
		}
		return 'help';
	}

	if (args.includes('--inspect')) {
		if (args.length !== 1) {
			throw new Error('--inspect cannot be combined with other arguments.');
		}
		return 'inspect';
	}

	if (args.includes('--dry-run')) {
		if (args.length !== 1) {
			throw new Error('--dry-run cannot be combined with other arguments.');
		}
		return 'dry-run';
	}

	const unknownArguments = args.filter((argument) => argument !== '--confirm');

	if (unknownArguments.length > 0) {
		throw new Error(`Unknown argument(s): ${unknownArguments.join(', ')}`);
	}

	if (!args.includes('--confirm')) {
		throw new Error(
			'Explicit confirmation required. Re-run with --confirm to authorize the backfill.',
		);
	}

	if (args.filter((argument) => argument === '--confirm').length !== 1) {
		throw new Error('--confirm may only be provided once.');
	}

	return 'run';
}

export async function runBackfillCli(args: string[]): Promise<void> {
	let mode: 'help' | 'inspect' | 'dry-run' | 'run';

	try {
		mode = validateArguments(args);
	} catch (error) {
		console.error(
			`ERROR: ${error instanceof Error ? error.message : String(error)}`,
		);
		printUsage();
		process.exitCode = 1;
		return;
	}

	if (mode === 'help') {
		printUsage();
		return;
	}

	if (
		!existsSync(resolve(process.cwd(), 'package.json')) ||
		!existsSync(
			resolve(process.cwd(), '4. backend/src/events/events.module.ts'),
		)
	) {
		console.error('ERROR: Run this command from the project root.');
		process.exitCode = 1;
		return;
	}

	// Load the root environment before resolving the database target.
	loadEnv({ path: resolve(process.cwd(), '.env') });

	let target: DatabaseTarget;

	try {
		target = getDatabaseTarget();
	} catch (error) {
		console.error(
			`ERROR: ${error instanceof Error ? error.message : String(error)}`,
		);
		process.exitCode = 1;
		return;
	}

	if (mode === 'inspect') {
		const safe = isSafeDatabaseTarget(target);

		console.log('\nDocument embedding backfill — inspection');
		console.log(`Database target: ${target.display}`);
		console.log(`Configuration source: ${target.configurationSource}`);
		console.log(
			`Exact production endpoint guard: ${safe ? 'PASS' : 'BLOCKED'}`,
		);
		console.log(
			safe
				? 'Approved host, port, database, and configuration source match.'
				: 'Target does not match the explicitly approved Neon production endpoint.',
		);
		console.log('Connection attempted: no');
		console.log('NestJS initialized: no');
		console.log(
			'Note: configuration only; physical database identity and provider branch are not independently verified.\n',
		);
		return;
	}

	try {
		assertSafeDatabaseTarget(target);
	} catch (error) {
		console.error(
			`ERROR: ${error instanceof Error ? error.message : String(error)}`,
		);
		process.exitCode = 1;
		return;
	}

	console.log(
		mode === 'dry-run'
			? '\nDocument embedding backfill — dry run'
			: '\nDocument embedding backfill',
	);
	console.log(`Database target: ${target.display}`);
	console.log(
		mode === 'dry-run'
			? 'Operation: read-only classification of event and venue embeddings'
			: 'Operation: insert or update event and venue embeddings',
	);
	console.log(
		'No database reset, reseed, or schema migration will be performed.\n',
	);

	let app:
		| Awaited<ReturnType<typeof NestFactory.createApplicationContext>>
		| undefined;

	try {
		app = await NestFactory.createApplicationContext(EmbeddingBackfillModule, {
			logger: ['error', 'warn'],
		});

		const embeddingService = app.get(DocumentEmbeddingService);

		if (mode === 'dry-run') {
			const result = await embeddingService.dryRun();

			console.log('Dry-run complete');
			console.log(`Documents discovered: ${result.total}`);
			console.log(`Would insert: ${result.wouldInsert}`);
			console.log(`Would update: ${result.wouldUpdate}`);
			console.log(`Skipped (unchanged): ${result.skipped}`);
			console.log(`Failed: ${result.failed}`);
			console.log('Embedding API calls: none');
			console.log('Database writes: none');

			if (result.failures.length > 0) {
				console.error('\nDocument inspection failures:');

				for (const failure of result.failures) {
					console.error(
						`- ${failure.source} ${failure.sourceId}: ${failure.message}`,
					);
				}

				process.exitCode = 1;
			} else {
				console.log('\nAll documents inspected successfully.');
			}
		} else {
			const result = await embeddingService.backfill();

			console.log('Backfill complete');
			console.log(`Documents discovered: ${result.total}`);
			console.log(`Embedded or updated: ${result.embedded}`);
			console.log(`Skipped (unchanged): ${result.skipped}`);
			console.log(`Failed: ${result.failed}`);

			if (result.failures.length > 0) {
				console.error('\nDocument failures:');

				for (const failure of result.failures) {
					console.error(
						`- ${failure.source} ${failure.sourceId}: ${failure.message}`,
					);
				}

				process.exitCode = 1;
			} else {
				console.log('\nAll documents processed successfully.');
			}
		}
	} catch (error) {
		console.error(
			`Backfill failed: ${error instanceof Error ? error.message : String(error)}`,
		);
		process.exitCode = 1;
	} finally {
		if (app) {
			try {
				await app.close();
			} catch (error) {
				console.error(
					`Failed to close the Nest application context: ${
						error instanceof Error ? error.message : String(error)
					}`,
				);
				process.exitCode = 1;
			}
		}
	}
}

if (require.main === module) {
	void runBackfillCli(process.argv.slice(2)).catch((error: unknown) => {
		console.error(
			`Unexpected CLI failure: ${error instanceof Error ? error.message : String(error)}`,
		);
		process.exitCode = 1;
	});
}
