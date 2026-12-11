import { createHash } from 'node:crypto';
import type { PoolClient } from 'pg';
import {
  asDatabaseService,
  createMockQuery,
} from '../../utils/testHelpers';
import { DocumentEmbeddingService } from '../../../4. backend/src/ai/document-embedding.service';
import { GEMINI_EMBEDDING_MODEL } from '../../../4. backend/src/ai/gemini/constants/gemini-embedding.constants';
import type { GeminiEmbeddingService } from '../../../4. backend/src/ai/gemini/gemini-embedding.service';

type EventRow = {
  id: number;
  name: string;
  description: string | null;
  venue_name: string;
  venue_address: string;
};

type VenueRow = {
  id: number;
  name: string;
  address: string;
  description: string | null;
  venue_type: string | null;
};

type ExistingEmbedding = {
  source: 'event' | 'venue';
  sourceId: number;
  content_hash: string;
  embedding_model: string;
};

const eventFixture: EventRow = {
  id: 11,
  name: 'Summer Concert',
  description: 'Live music beside the lake.',
  venue_name: 'Harbour Hall',
  venue_address: '10 Queens Quay, Toronto',
};

const venueFixture: VenueRow = {
  id: 21,
  name: 'Harbour Hall',
  address: '10 Queens Quay, Toronto',
  description: 'A waterfront event space.',
  venue_type: 'Concert venue',
};

const eventContent = [
  'Description: Live music beside the lake.',
  'Venue: Harbour Hall',
  'Venue address: 10 Queens Quay, Toronto',
].join('\n');

const venueContent = [
  'Address: 10 Queens Quay, Toronto',
  'Venue type: Concert venue',
  'Description: A waterfront event space.',
].join('\n');

const hashDocument = (title: string, content: string): string =>
  createHash('sha256')
    .update(JSON.stringify([title.trim(), content]))
    .digest('hex');

const createHarness = () => {
  const query = createMockQuery();
  const poolQuery = createMockQuery();
  const client = { query } as unknown as PoolClient;

  const readOnlyTransaction = jest.fn<
    Promise<unknown>,
    [(client: PoolClient) => Promise<unknown>]
  >(async (callback) => callback(client));

  const withAdvisoryLock = jest.fn(
    async (
      _lockKey: string,
      callback: (client: PoolClient) => Promise<unknown>,
    ) => callback(client),
  );

  const embedDocument = jest
    .fn<Promise<number[]>, [title: string, content: string]>()
    .mockResolvedValue([0.1, -0.2, 0.3]);

  const db = Object.assign(
    asDatabaseService({ query: poolQuery, readOnlyTransaction }),
    { withAdvisoryLock },
  );
  const embeddingService = {
    embedDocument,
  } as unknown as GeminiEmbeddingService;

  return {
    query,
    poolQuery,
    client,
    readOnlyTransaction,
    withAdvisoryLock,
    embedDocument,
    service: new DocumentEmbeddingService(db, embeddingService),
  };
};

const configureSuccessfulQueries = (
  query: ReturnType<typeof createMockQuery>,
  events: EventRow[] = [eventFixture],
  venues: VenueRow[] = [venueFixture],
  existing: ExistingEmbedding[] = [],
): void => {
  query.mockImplementation(async (sql, params = []) => {
    if (
      sql.includes('SAVEPOINT') ||
      sql.includes('ROLLBACK TO SAVEPOINT') ||
      sql.includes('RELEASE SAVEPOINT')
    ) {
      return { rows: [] };
    }

    if (sql.includes('FROM events e')) {
      return { rows: events };
    }

    if (sql.includes('FROM venues') && sql.includes('ORDER BY id')) {
      return { rows: venues };
    }

    if (sql.includes('SELECT content_hash')) {
      const source = sql.includes('WHERE event_id') ? 'event' : 'venue';
      const match = existing.find(
        (item) => item.source === source && item.sourceId === params[0],
      );

      return { rows: match ? [match] : [] };
    }

    if (sql.includes('INSERT INTO document_embeddings')) {
      return { rows: [] };
    }

    throw new Error(`Unexpected database query: ${sql}`);
  });
};

describe('DocumentEmbeddingService', () => {
  describe('read-only dry run', () => {
    it('should classify documents as inserts, updates, or unchanged', async () => {
      const secondEvent: EventRow = {
        ...eventFixture,
        id: 12,
        name: 'Community Film Night',
      };

      const { query, readOnlyTransaction, embedDocument, service } =
        createHarness();

      configureSuccessfulQueries(
        query,
        [eventFixture, secondEvent],
        [venueFixture],
        [
          {
            source: 'event',
            sourceId: eventFixture.id,
            content_hash: hashDocument(eventFixture.name, eventContent),
            embedding_model: GEMINI_EMBEDDING_MODEL,
          },
          {
            source: 'venue',
            sourceId: venueFixture.id,
            content_hash: hashDocument(venueFixture.name, venueContent),
            embedding_model: 'previous-embedding-model',
          },
        ],
      );

      await expect(service.dryRun()).resolves.toEqual({
        total: 3,
        wouldInsert: 1,
        wouldUpdate: 1,
        skipped: 1,
        failed: 0,
        failures: [],
      });

      expect(readOnlyTransaction).toHaveBeenCalledTimes(1);
      expect(embedDocument).not.toHaveBeenCalled();
      expect(
        query.mock.calls.some(([sql]) =>
          /\b(INSERT|UPDATE|DELETE)\b/i.test(sql),
        ),
      ).toBe(false);
    });

    it('should isolate an individual lookup failure and continue inspecting', async () => {
      const secondEvent: EventRow = {
        ...eventFixture,
        id: 12,
        name: 'Community Film Night',
      };

      const { query, embedDocument, service } = createHarness();
      let failedFirstLookup = false;

      configureSuccessfulQueries(
        query,
        [eventFixture, secondEvent],
        [venueFixture],
      );

      query.mockImplementation(async (sql, params = []) => {
        if (
          sql.includes('SAVEPOINT') ||
          sql.includes('ROLLBACK TO SAVEPOINT') ||
          sql.includes('RELEASE SAVEPOINT')
        ) {
          return { rows: [] };
        }

        if (sql.includes('SELECT content_hash')) {
          if (!failedFirstLookup && params[0] === eventFixture.id) {
            failedFirstLookup = true;
            throw new Error('Embedding lookup failed');
          }

          return { rows: [] };
        }

        if (sql.includes('FROM events e')) {
          return { rows: [eventFixture, secondEvent] };
        }

        if (sql.includes('FROM venues') && sql.includes('ORDER BY id')) {
          return { rows: [venueFixture] };
        }

        throw new Error(`Unexpected database query: ${sql}`);
      });

      await expect(service.dryRun()).resolves.toEqual({
        total: 3,
        wouldInsert: 2,
        wouldUpdate: 0,
        skipped: 0,
        failed: 1,
        failures: [
          {
            source: 'event',
            sourceId: eventFixture.id,
            message: 'Embedding lookup failed',
          },
        ],
      });

      expect(
        query.mock.calls.some(([sql]) =>
          sql.includes('ROLLBACK TO SAVEPOINT'),
        ),
      ).toBe(true);
      expect(embedDocument).not.toHaveBeenCalled();
    });

    it('should reject when an initial source query fails', async () => {
      const { query, embedDocument, service } = createHarness();
      query.mockRejectedValueOnce(new Error('Events query failed'));

      await expect(service.dryRun()).rejects.toThrow('Events query failed');
      expect(embedDocument).not.toHaveBeenCalled();
    });
  });

  describe('source loading', () => {
    it('should return zero counts when no events or venues exist', async () => {
      const { query, embedDocument, service } = createHarness();
      configureSuccessfulQueries(query, [], []);

      await expect(service.backfill()).resolves.toEqual({
        total: 0,
        embedded: 0,
        skipped: 0,
        failed: 0,
        failures: [],
      });

      expect(query).toHaveBeenCalledTimes(2);
      expect(embedDocument).not.toHaveBeenCalled();
    });

    it('should reject when an initial source query fails', async () => {
      const { query, embedDocument, service } = createHarness();
      query.mockRejectedValueOnce(new Error('Events query failed'));
      query.mockResolvedValueOnce({ rows: [venueFixture] });

      await expect(service.backfill()).rejects.toThrow(
        'Events query failed',
      );
      expect(embedDocument).not.toHaveBeenCalled();
    });
  });

  describe('document persistence', () => {
    it('should hold one advisory lock and use its client for every backfill query', async () => {
      const {
        query,
        poolQuery,
        client,
        withAdvisoryLock,
        service,
      } = createHarness();

      configureSuccessfulQueries(query);

      await service.backfill();

      expect(withAdvisoryLock).toHaveBeenCalledTimes(1);
      expect(withAdvisoryLock).toHaveBeenCalledWith(
        expect.stringMatching(/^-?\d+$/),
        expect.any(Function),
      );
      expect(withAdvisoryLock.mock.results[0]?.value).toBeInstanceOf(Promise);
      expect(poolQuery).not.toHaveBeenCalled();
      expect(query).toHaveBeenCalled();
      expect(client.query).toBe(query);
    });

    it('should embed and persist event and venue documents', async () => {
      const { query, embedDocument, service } = createHarness();
      configureSuccessfulQueries(query);

      const result = await service.backfill();

      expect(result).toEqual({
        total: 2,
        embedded: 2,
        skipped: 0,
        failed: 0,
        failures: [],
      });

      expect(embedDocument).toHaveBeenNthCalledWith(
        1,
        eventFixture.name,
        eventContent,
      );
      expect(embedDocument).toHaveBeenNthCalledWith(
        2,
        venueFixture.name,
        venueContent,
      );

      const eventInsert = query.mock.calls.find(
        ([sql]) =>
          sql.includes('INSERT INTO document_embeddings') &&
          sql.includes('event_id'),
      );
      const venueInsert = query.mock.calls.find(
        ([sql]) =>
          sql.includes('INSERT INTO document_embeddings') &&
          sql.includes('venue_id'),
      );

      expect(eventInsert?.[1]).toEqual([
        eventFixture.id,
        eventContent,
        hashDocument(eventFixture.name, eventContent),
        '[0.1,-0.2,0.3]',
        GEMINI_EMBEDDING_MODEL,
      ]);

      expect(venueInsert?.[1]).toEqual([
        venueFixture.id,
        venueContent,
        hashDocument(venueFixture.name, venueContent),
        '[0.1,-0.2,0.3]',
        GEMINI_EMBEDDING_MODEL,
      ]);
    });

    it('should skip documents with unchanged hashes and embedding models', async () => {
      const { query, embedDocument, service } = createHarness();
      configureSuccessfulQueries(query, [eventFixture], [venueFixture], [
        {
          source: 'event',
          sourceId: eventFixture.id,
          content_hash: hashDocument(eventFixture.name, eventContent),
          embedding_model: GEMINI_EMBEDDING_MODEL,
        },
        {
          source: 'venue',
          sourceId: venueFixture.id,
          content_hash: hashDocument(venueFixture.name, venueContent),
          embedding_model: GEMINI_EMBEDDING_MODEL,
        },
      ]);

      const result = await service.backfill();

      expect(result).toMatchObject({
        total: 2,
        embedded: 0,
        skipped: 2,
        failed: 0,
      });
      expect(embedDocument).not.toHaveBeenCalled();
      expect(
        query.mock.calls.some(([sql]) => sql.includes('INSERT INTO')),
      ).toBe(false);
    });

    it('should regenerate embeddings when the stored model differs', async () => {
      const { query, embedDocument, service } = createHarness();
      configureSuccessfulQueries(query, [eventFixture], [venueFixture], [
        {
          source: 'event',
          sourceId: eventFixture.id,
          content_hash: hashDocument(eventFixture.name, eventContent),
          embedding_model: 'previous-embedding-model',
        },
        {
          source: 'venue',
          sourceId: venueFixture.id,
          content_hash: hashDocument(venueFixture.name, venueContent),
          embedding_model: GEMINI_EMBEDDING_MODEL,
        },
      ]);

      const result = await service.backfill();

      expect(result).toMatchObject({
        total: 2,
        embedded: 1,
        skipped: 1,
        failed: 0,
      });
      expect(embedDocument).toHaveBeenCalledTimes(1);
      expect(embedDocument).toHaveBeenCalledWith(
        eventFixture.name,
        eventContent,
      );
    });

    it('should regenerate embeddings when source content changes', async () => {
      const changedEvent = {
        ...eventFixture,
        description: 'An updated live music programme.',
      };
      const changedContent = [
        'Description: An updated live music programme.',
        'Venue: Harbour Hall',
        'Venue address: 10 Queens Quay, Toronto',
      ].join('\n');

      const { query, embedDocument, service } = createHarness();
      configureSuccessfulQueries(query, [changedEvent], [], [
        {
          source: 'event',
          sourceId: eventFixture.id,
          content_hash: hashDocument(eventFixture.name, eventContent),
          embedding_model: GEMINI_EMBEDDING_MODEL,
        },
      ]);

      const result = await service.backfill();

      expect(result).toMatchObject({
        total: 1,
        embedded: 1,
        skipped: 0,
        failed: 0,
      });
      expect(embedDocument).toHaveBeenCalledWith(
        changedEvent.name,
        changedContent,
      );
    });
  });

  describe('failure isolation', () => {
    it('should continue when an individual embedding request fails', async () => {
      const secondEvent: EventRow = {
        ...eventFixture,
        id: 12,
        name: 'Community Film Night',
        description: 'Outdoor community film screening.',
      };

      const { query, embedDocument, service } = createHarness();
      configureSuccessfulQueries(query, [eventFixture, secondEvent]);
      embedDocument.mockImplementation(async (title) => {
        if (title === eventFixture.name) {
          throw new Error('Provider temporarily unavailable');
        }

        return [0.1, -0.2, 0.3];
      });

      const result = await service.backfill();

      expect(result).toMatchObject({
        total: 3,
        embedded: 2,
        skipped: 0,
        failed: 1,
      });
      expect(result.failures).toEqual([
        {
          source: 'event',
          sourceId: eventFixture.id,
          message: 'Provider temporarily unavailable',
        },
      ]);
      expect(embedDocument).toHaveBeenCalledTimes(3);
      expect(
        query.mock.calls.filter(([sql]) =>
          sql.includes('INSERT INTO document_embeddings'),
        ),
      ).toHaveLength(2);
    });

    it('should continue when an individual database upsert fails', async () => {
      const { query, embedDocument, service } = createHarness();

      query.mockImplementation(async (sql) => {
        if (sql.includes('FROM events e')) {
          return { rows: [eventFixture] };
        }

        if (sql.includes('FROM venues') && sql.includes('ORDER BY id')) {
          return { rows: [venueFixture] };
        }

        if (sql.includes('SELECT content_hash')) {
          return { rows: [] };
        }

        if (
          sql.includes('INSERT INTO document_embeddings') &&
          sql.includes('event_id')
        ) {
          throw new Error('Event embedding persistence failed');
        }

        if (sql.includes('INSERT INTO document_embeddings')) {
          return { rows: [] };
        }

        throw new Error(`Unexpected database query: ${sql}`);
      });

      const result = await service.backfill();

      expect(result).toMatchObject({
        total: 2,
        embedded: 1,
        skipped: 0,
        failed: 1,
      });
      expect(result.failures).toEqual([
        {
          source: 'event',
          sourceId: eventFixture.id,
          message: 'Event embedding persistence failed',
        },
      ]);
      expect(embedDocument).toHaveBeenCalledTimes(2);
      expect(
        query.mock.calls.some(
          ([sql]) =>
            sql.includes('INSERT INTO document_embeddings') &&
            sql.includes('venue_id'),
        ),
      ).toBe(true);
    });
  });
});
