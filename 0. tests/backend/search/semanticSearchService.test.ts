import { DatabaseService } from '../../../4. backend/src/database/database.service';
import { GeminiEmbeddingService } from '../../../4. backend/src/ai/gemini/gemini-embedding.service';
import { GEMINI_EMBEDDING_MODEL } from '../../../4. backend/src/ai/gemini/constants/gemini-embedding.constants';
import { SemanticSearchService } from '../../../4. backend/src/search/semantic-search.service';

describe('SemanticSearchService', () => {
  let service: SemanticSearchService;
  let db: { query: jest.Mock };
  let embeddingService: { embedQuery: jest.Mock };

  const embedding = [0.1, 0.2, 0.3];

  beforeEach(() => {
    db = {
      query: jest.fn().mockResolvedValue({ rows: [] }),
    };

    embeddingService = {
      embedQuery: jest.fn().mockResolvedValue(embedding),
    };

    service = new SemanticSearchService(
      db as unknown as DatabaseService,
      embeddingService as unknown as GeminiEmbeddingService,
    );
  });

  it('embeds the interpreted intent and returns event IDs in retrieval order', async () => {
    db.query.mockResolvedValueOnce({
      rows: [
        { event_id: 12, distance: '0.08' },
        { event_id: 7, distance: '0.14' },
      ],
    });

    const result = await service.searchCandidates(
      'relaxing outdoor activities',
      {},
    );

    expect(embeddingService.embedQuery).toHaveBeenCalledWith(
      'relaxing outdoor activities',
    );
    expect(result).toEqual([12, 7]);

    expect(db.query).toHaveBeenCalledTimes(1);
    expect(db.query.mock.calls[0][1]).toEqual([
      '[0.1,0.2,0.3]',
      GEMINI_EMBEDDING_MODEL,
      50,
    ]);
  });

  it('searches both event and venue embeddings using cosine distance', async () => {
    await service.searchCandidates('live music', {});

    const sql = db.query.mock.calls[0][0] as string;

    expect(sql).toContain('embeddings.embedding <=> $1::vector');
    expect(sql).toContain('embeddings.event_id IS NOT NULL');
    expect(sql).toContain('embeddings.venue_id IS NOT NULL');
    expect(sql).toContain('JOIN events');
    expect(sql).toContain('UNION ALL');
    expect(sql).toContain('MIN(distance)');
    expect(sql).toContain('GROUP BY event_id');
    expect(sql).toContain('embeddings.embedding_model = $2');
  });

  it('orders candidates by semantic distance before using event start time as a tie-breaker', async () => {
    await service.searchCandidates('outdoor events', {});

    const sql = db.query.mock.calls[0][0] as string;

    expect(sql).toMatch(
      /ORDER BY event_relevance\.distance ASC, e\.start_time ASC, e\.id ASC/,
    );
    expect(sql).toMatch(/LIMIT \$3/);
  });

  it('applies date and time filters during semantic retrieval', async () => {
    await service.searchCandidates('coffee meetup', {
      startAfter: '2026-12-01T00:00:00.000Z',
      startBefore: '2027-01-01T00:00:00.000Z',
      timeRange: {
        startTime: '18:00',
        endTime: '21:00',
      },
    });

    const sql = db.query.mock.calls[0][0] as string;
    const params = db.query.mock.calls[0][1] as unknown[];

    expect(sql).toContain('e.start_time >= $3');
    expect(sql).toContain('e.start_time < $4');
    expect(sql).toContain('$5::time');
    expect(sql).toContain('$6::time');

    expect(params).toEqual([
      '[0.1,0.2,0.3]',
      GEMINI_EMBEDDING_MODEL,
      '2026-12-01T00:00:00.000Z',
      '2027-01-01T00:00:00.000Z',
      '18:00',
      '21:00',
      50,
    ]);
  });

  it('preserves an explicitly empty reconciled time selection', async () => {
    await service.searchCandidates('outdoor activities', {
      timeIntervals: [],
    });

    const sql = db.query.mock.calls[0][0] as string;

    expect(sql).toContain('WHERE FALSE');
    expect(db.query.mock.calls[0][1]).toEqual([
      '[0.1,0.2,0.3]',
      GEMINI_EMBEDDING_MODEL,
      50,
    ]);
  });

  it('rejects an empty semantic intent without calling external services', async () => {
    await expect(
      service.searchCandidates('   ', {}),
    ).rejects.toThrow('Semantic search intent must not be empty');

    expect(embeddingService.embedQuery).not.toHaveBeenCalled();
    expect(db.query).not.toHaveBeenCalled();
  });

  it('propagates embedding failures without querying the database', async () => {
    const error = new Error('Embedding provider unavailable');
    embeddingService.embedQuery.mockRejectedValueOnce(error);

    await expect(
      service.searchCandidates('outdoor activities', {}),
    ).rejects.toBe(error);

    expect(db.query).not.toHaveBeenCalled();
  });

  it('returns an empty list when no semantic candidates match', async () => {
    db.query.mockResolvedValueOnce({ rows: [] });

    const result = await service.searchCandidates('unmatched intent', {});

    expect(result).toEqual([]);
  });
});
