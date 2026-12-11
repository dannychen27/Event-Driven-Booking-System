import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { SearchFilters } from '../types/search/natural-language-search.types';
import { buildTimeOfDayIntervals } from './time-of-day-intervals';
import { buildEventDateRangeFilters } from '../events/events.helpers';
import { GeminiEmbeddingService } from '../ai/gemini/gemini-embedding.service';
import { GEMINI_EMBEDDING_MODEL } from '../ai/gemini/constants/gemini-embedding.constants';

const MAX_SEMANTIC_SEARCH_CANDIDATES = 50;

type SemanticEventMatch = Record<string, unknown> & {
	event_id: number;
	distance: number;
};

@Injectable()
export class SemanticSearchService {
	constructor(
		private readonly db: DatabaseService,
		private readonly embeddingService: GeminiEmbeddingService,
	) {}

	async searchCandidates(
		intent: string,
		filters: SearchFilters,
	): Promise<number[]> {
		if (!intent.trim()) {
			throw new Error('Semantic search intent must not be empty');
		}

		const embedding = await this.embeddingService.embedQuery(intent);
		const vector = `[${embedding.join(',')}]`;

		const timeIntervals =
			filters.timeIntervals !== undefined
				? filters.timeIntervals
				: buildTimeOfDayIntervals(filters.timeOfDay);

		const dateFilters = buildEventDateRangeFilters({
			startAfter: filters.startAfter,
			startBefore: filters.startBefore,
			includePastEvents: filters.includePastEvents,
			includeFutureEvents: filters.includeFutureEvents,
			timeIntervals,
			timeRange: filters.timeRange,
			initialParamCount: 2,
		});

		const conditions = dateFilters.conditions.length
			? `WHERE ${dateFilters.conditions.join(' AND ')}`
			: '';

		const limitParameterIndex = 2 + dateFilters.params.length + 1;

		const result = await this.db.query<SemanticEventMatch>(
			`
        WITH semantic_matches AS (
          SELECT
            embeddings.event_id,
            embeddings.embedding <=> $1::vector AS distance
          FROM document_embeddings embeddings
          WHERE embeddings.event_id IS NOT NULL
            AND embeddings.embedding_model = $2

          UNION ALL

          SELECT
            events.id AS event_id,
            embeddings.embedding <=> $1::vector AS distance
          FROM document_embeddings embeddings
          JOIN events
            ON events.venue_id = embeddings.venue_id
          WHERE embeddings.venue_id IS NOT NULL
            AND embeddings.embedding_model = $2
        ),
        event_relevance AS (
          SELECT
            event_id,
            MIN(distance) AS distance
          FROM semantic_matches
          GROUP BY event_id
        )
        SELECT
          event_relevance.event_id,
          event_relevance.distance
        FROM event_relevance
        JOIN events e ON e.id = event_relevance.event_id
        JOIN venues v ON v.id = e.venue_id
        ${conditions}
        ORDER BY event_relevance.distance ASC, e.start_time ASC, e.id ASC
        LIMIT $${limitParameterIndex};
      `,
			[
				vector,
				GEMINI_EMBEDDING_MODEL,
				...dateFilters.params,
				MAX_SEMANTIC_SEARCH_CANDIDATES,
			],
		);

		return result.rows.map((row) => row.event_id);
	}
}
