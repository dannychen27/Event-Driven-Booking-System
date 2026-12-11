import { createHash } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { PoolClient } from 'pg';
import { DatabaseService } from '../database/database.service';
import { GEMINI_EMBEDDING_MODEL } from './gemini/constants/gemini-embedding.constants';
import { GeminiEmbeddingService } from './gemini/gemini-embedding.service';

// Dedicated application-level PostgreSQL advisory lock for embedding backfills.
const DOCUMENT_EMBEDDING_BACKFILL_LOCK_KEY = '72419023847651001';

type EventDocumentRow = Record<string, unknown> & {
	id: number;
	name: string;
	description: string | null;
	venue_name: string;
	venue_address: string;
};

type VenueDocumentRow = Record<string, unknown> & {
	id: number;
	name: string;
	address: string;
	description: string | null;
	venue_type: string | null;
};

type ExistingEmbeddingRow = Record<string, unknown> & {
	content_hash: string;
	embedding_model: string;
};

type DocumentSource = 'event' | 'venue';

type DocumentFailure = {
	source: DocumentSource;
	sourceId: number;
	message: string;
};

export type DocumentEmbeddingBackfillResult = {
	total: number;
	embedded: number;
	skipped: number;
	failed: number;
	failures: DocumentFailure[];
};

export type DocumentEmbeddingDryRunResult = {
	total: number;
	wouldInsert: number;
	wouldUpdate: number;
	skipped: number;
	failed: number;
	failures: DocumentFailure[];
};

@Injectable()
export class DocumentEmbeddingService {
	constructor(
		private readonly db: DatabaseService,
		private readonly embeddingService: GeminiEmbeddingService,
	) {}

	async backfill(): Promise<DocumentEmbeddingBackfillResult> {
		return this.db.withAdvisoryLock(
			DOCUMENT_EMBEDDING_BACKFILL_LOCK_KEY,
			async (client) => {
				const eventsResult = await client.query<EventDocumentRow>(`
          SELECT
            e.id,
            e.name,
            e.description,
            v.name AS venue_name,
            v.address AS venue_address
          FROM events e
          JOIN venues v ON v.id = e.venue_id
          ORDER BY e.id ASC;
        `);

				const venuesResult = await client.query<VenueDocumentRow>(`
          SELECT
            id,
            name,
            address,
            description,
            venue_type
          FROM venues
          ORDER BY id ASC;
        `);

				const result: DocumentEmbeddingBackfillResult = {
					total: eventsResult.rows.length + venuesResult.rows.length,
					embedded: 0,
					skipped: 0,
					failed: 0,
					failures: [],
				};

				for (const event of eventsResult.rows) {
					await this.processDocument(
						'event',
						event.id,
						event.name,
						this.buildEventContent(event),
						result,
						client,
					);
				}

				for (const venue of venuesResult.rows) {
					await this.processDocument(
						'venue',
						venue.id,
						venue.name,
						this.buildVenueContent(venue),
						result,
						client,
					);
				}

				return result;
			},
		);
	}

	async dryRun(): Promise<DocumentEmbeddingDryRunResult> {
		return this.db.readOnlyTransaction(async (client) => {
			const eventsResult = await client.query<EventDocumentRow>(`
        SELECT
          e.id,
          e.name,
          e.description,
          v.name AS venue_name,
          v.address AS venue_address
        FROM events e
        JOIN venues v ON v.id = e.venue_id
        ORDER BY e.id ASC;
      `);

			const venuesResult = await client.query<VenueDocumentRow>(`
        SELECT
          id,
          name,
          address,
          description,
          venue_type
        FROM venues
        ORDER BY id ASC;
      `);

			const result: DocumentEmbeddingDryRunResult = {
				total: eventsResult.rows.length + venuesResult.rows.length,
				wouldInsert: 0,
				wouldUpdate: 0,
				skipped: 0,
				failed: 0,
				failures: [],
			};

			const inspectDocument = async (
				source: DocumentSource,
				sourceId: number,
				title: string,
				content: string,
			): Promise<void> => {
				try {
					const contentHash = createHash('sha256')
						.update(JSON.stringify([title.trim(), content]))
						.digest('hex');

					let savepointCreated = false;

					try {
						await client.query('SAVEPOINT document_embedding_dry_run_item');
						savepointCreated = true;

						const existing = await this.findExistingEmbedding(
							source,
							sourceId,
							client,
						);

						await client.query(
							'RELEASE SAVEPOINT document_embedding_dry_run_item',
						);
						savepointCreated = false;

						if (!existing) {
							result.wouldInsert += 1;
						} else if (
							existing.content_hash === contentHash &&
							existing.embedding_model === GEMINI_EMBEDDING_MODEL
						) {
							result.skipped += 1;
						} else {
							result.wouldUpdate += 1;
						}
					} catch (error) {
						if (savepointCreated) {
							await client.query(
								'ROLLBACK TO SAVEPOINT document_embedding_dry_run_item',
							);
							await client.query(
								'RELEASE SAVEPOINT document_embedding_dry_run_item',
							);
						}

						throw error;
					}
				} catch (error) {
					result.failed += 1;
					result.failures.push({
						source,
						sourceId,
						message:
							error instanceof Error
								? error.message
								: 'Unknown inspection error',
					});
				}
			};

			for (const event of eventsResult.rows) {
				await inspectDocument(
					'event',
					event.id,
					event.name,
					this.buildEventContent(event),
				);
			}

			for (const venue of venuesResult.rows) {
				await inspectDocument(
					'venue',
					venue.id,
					venue.name,
					this.buildVenueContent(venue),
				);
			}

			return result;
		});
	}

	private buildEventContent(event: EventDocumentRow): string {
		return [
			event.description?.trim()
				? `Description: ${event.description.trim()}`
				: undefined,
			`Venue: ${event.venue_name.trim()}`,
			`Venue address: ${event.venue_address.trim()}`,
		]
			.filter((value): value is string => Boolean(value))
			.join('\n');
	}

	private buildVenueContent(venue: VenueDocumentRow): string {
		return [
			`Address: ${venue.address.trim()}`,
			venue.venue_type?.trim()
				? `Venue type: ${venue.venue_type.trim()}`
				: undefined,
			venue.description?.trim()
				? `Description: ${venue.description.trim()}`
				: undefined,
		]
			.filter((value): value is string => Boolean(value))
			.join('\n');
	}

	private async processDocument(
		source: DocumentSource,
		sourceId: number,
		title: string,
		content: string,
		result: DocumentEmbeddingBackfillResult,
		client: PoolClient,
	): Promise<void> {
		try {
			const contentHash = createHash('sha256')
				.update(JSON.stringify([title.trim(), content]))
				.digest('hex');

			const existing = await this.findExistingEmbedding(
				source,
				sourceId,
				client,
			);

			if (
				existing?.content_hash === contentHash &&
				existing.embedding_model === GEMINI_EMBEDDING_MODEL
			) {
				result.skipped += 1;
				return;
			}

			const embedding = await this.embeddingService.embedDocument(
				title,
				content,
			);

			const vector = `[${embedding.join(',')}]`;

			if (source === 'event') {
				await client.query(
					`
            INSERT INTO document_embeddings (
              event_id,
              chunk_index,
              content,
              content_hash,
              embedding,
              embedding_model
            )
            VALUES ($1, 0, $2, $3, $4::vector, $5)
            ON CONFLICT (event_id, chunk_index)
              WHERE event_id IS NOT NULL
            DO UPDATE SET
              content = EXCLUDED.content,
              content_hash = EXCLUDED.content_hash,
              embedding = EXCLUDED.embedding,
              embedding_model = EXCLUDED.embedding_model,
              updated_at = CURRENT_TIMESTAMP;
          `,
					[sourceId, content, contentHash, vector, GEMINI_EMBEDDING_MODEL],
				);
			} else {
				await client.query(
					`
            INSERT INTO document_embeddings (
              venue_id,
              chunk_index,
              content,
              content_hash,
              embedding,
              embedding_model
            )
            VALUES ($1, 0, $2, $3, $4::vector, $5)
            ON CONFLICT (venue_id, chunk_index)
              WHERE venue_id IS NOT NULL
            DO UPDATE SET
              content = EXCLUDED.content,
              content_hash = EXCLUDED.content_hash,
              embedding = EXCLUDED.embedding,
              embedding_model = EXCLUDED.embedding_model,
              updated_at = CURRENT_TIMESTAMP;
          `,
					[sourceId, content, contentHash, vector, GEMINI_EMBEDDING_MODEL],
				);
			}

			result.embedded += 1;
		} catch (error) {
			result.failed += 1;
			result.failures.push({
				source,
				sourceId,
				message:
					error instanceof Error ? error.message : 'Unknown embedding error',
			});
		}
	}

	private async findExistingEmbedding(
		source: DocumentSource,
		sourceId: number,
		client?: PoolClient,
	): Promise<ExistingEmbeddingRow | undefined> {
		const query =
			source === 'event'
				? `
            SELECT content_hash, embedding_model
            FROM document_embeddings
            WHERE event_id = $1 AND chunk_index = 0;
          `
				: `
            SELECT content_hash, embedding_model
            FROM document_embeddings
            WHERE venue_id = $1 AND chunk_index = 0;
          `;

		const existing = client
			? await client.query<ExistingEmbeddingRow>(query, [sourceId])
			: await this.db.query<ExistingEmbeddingRow>(query, [sourceId]);

		return existing.rows[0];
	}
}
