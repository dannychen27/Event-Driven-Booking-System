import { existsSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { DatabaseService } from '../../../4. backend/src/database/database.service';
import {
  GEMINI_EMBEDDING_DIMENSIONS,
  GEMINI_EMBEDDING_MODEL,
} from '../../../4. backend/src/ai/gemini/constants/gemini-embedding.constants';
import { GeminiEmbeddingService } from '../../../4. backend/src/ai/gemini/gemini-embedding.service';
import {
  getDatabaseTarget,
  isSafeDatabaseTarget,
} from '../../../4. backend/scripts/backfill-database-target';

import { retrievalCases } from './retrieval-cases';
import { evaluateRetrieval, summarizeRetrieval } from './retrieval-metrics';
import type {
  RankedEvent,
  RetrievalCaseResult,
  RetrievalResultsFile,
} from './retrieval-types';

const MAX_CANDIDATES = 50;
const STATEMENT_TIMEOUT = '15s';
const LOCK_TIMEOUT = '3s';
const IDLE_TRANSACTION_TIMEOUT = '30s';

const RETRIEVAL_SQL = `
WITH semantic_matches AS (
  SELECT
    embeddings.event_id,
    embeddings.embedding <=> $1::vector AS distance,
    'event'::text AS source
  FROM document_embeddings embeddings
  WHERE embeddings.event_id IS NOT NULL
    AND embeddings.embedding_model = $2

  UNION ALL

  SELECT
    events.id AS event_id,
    embeddings.embedding <=> $1::vector AS distance,
    'venue'::text AS source
  FROM document_embeddings embeddings
  JOIN events ON events.venue_id = embeddings.venue_id
  WHERE embeddings.venue_id IS NOT NULL
    AND embeddings.embedding_model = $2
),
event_relevance AS (
  SELECT
    event_id,
    MIN(distance) AS combined_distance,
    MIN(distance) FILTER (WHERE source = 'event') AS event_distance,
    MIN(distance) FILTER (WHERE source = 'venue') AS venue_distance
  FROM semantic_matches
  GROUP BY event_id
)
SELECT
  event_relevance.event_id,
  event_relevance.combined_distance,
  event_relevance.event_distance,
  event_relevance.venue_distance,
  CASE
    WHEN event_relevance.event_distance IS NULL THEN 'venue'
    WHEN event_relevance.venue_distance IS NULL THEN 'event'
    WHEN event_relevance.event_distance = event_relevance.venue_distance THEN 'both'
    WHEN event_relevance.event_distance < event_relevance.venue_distance THEN 'event'
    ELSE 'venue'
  END AS best_source
FROM event_relevance
JOIN events e ON e.id = event_relevance.event_id
JOIN venues v ON v.id = e.venue_id
ORDER BY
  event_relevance.combined_distance ASC,
  e.start_time ASC,
  e.id ASC
LIMIT $3
`;

type DatabaseIdentity = {
  database_name: string;
  database_user: string;
  server_address: string | null;
  transaction_read_only: string;
};

type RetrievalRow = {
  event_id: number | string;
  combined_distance: number | string;
  event_distance: number | string | null;
  venue_distance: number | string | null;
  best_source: 'event' | 'venue' | 'both';
};

function printUsage(): void {
  console.log(`
Semantic retrieval evaluation

Usage:
  npm run evaluate:semantic-retrieval

Options:
  --help   Display this help message.

The command must be run from the project root.
It embeds the 12 benchmark queries, then retrieves candidates from the
approved production database inside a read-only transaction.
No database writes, migrations, resets, reseeds, or backfills are performed.
`);
}

function validateArguments(args: string[]): 'help' | 'run' {
  if (args.includes('--help')) {
    if (args.length !== 1) {
      throw new Error('--help cannot be combined with other arguments.');
    }
    return 'help';
  }

  if (args.length > 0) {
    throw new Error(`Unknown argument(s): ${args.join(', ')}`);
  }

  return 'run';
}

function toNullableNumber(value: number | string | null): number | null {
  return value === null ? null : Number(value);
}

function mapRankedEvents(rows: RetrievalRow[]): RankedEvent[] {
  return rows.map((row) => ({
    eventId: Number(row.event_id),
    combinedDistance: Number(row.combined_distance),
    eventDistance: toNullableNumber(row.event_distance),
    venueDistance: toNullableNumber(row.venue_distance),
    bestSource: row.best_source,
  }));
}

function formatMetric(value: number | null): string {
  return value === null ? 'n/a' : value.toFixed(3);
}

async function runEvaluation(): Promise<void> {
  const root = process.cwd();

  if (
    !existsSync(resolve(root, 'package.json')) ||
    !existsSync(resolve(root, '4. backend/src/events/events.module.ts')) ||
    !existsSync(resolve(root, '0. tests/evaluation/semantic-retrieval/retrieval-cases.ts'))
  ) {
    throw new Error('Run this command from the project root.');
  }

  // Resolve dotenv from the backend installation without exposing its values.
  const dotenvPath = resolve(root, '4. backend/node_modules/dotenv');
  if (!existsSync(dotenvPath)) {
    throw new Error('Backend dotenv dependency is unavailable.');
  }

  const envPath = resolve(root, '.env');
  if (existsSync(envPath)) {
    const dotenv = require(dotenvPath) as {
      config: (options: { path: string }) => { error?: Error };
    };
    const envResult = dotenv.config({ path: envPath });

    if (envResult.error) {
      throw new Error(`Could not load the root .env file: ${envResult.error.message}`);
    }
  }

  const target = getDatabaseTarget();
  if (!isSafeDatabaseTarget(target)) {
    throw new Error(
      [
        'Refusing to connect to an unapproved database target.',
        'Only the explicitly approved Neon production endpoint is permitted.',
        'The booking_system_showcase database is never permitted.',
      ].join(' '),
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is required; no API key value will be displayed.');
  }

  console.log('\nSemantic retrieval evaluation');
  console.log(`Database target: ${target.display}`);
  console.log(`Configuration source: ${target.configurationSource}`);
  console.log('Exact production endpoint guard: PASS');
  console.log(`Embedding model: ${GEMINI_EMBEDDING_MODEL}`);
  console.log(`Embedding dimensions: ${GEMINI_EMBEDDING_DIMENSIONS}`);
  console.log(`Benchmark cases: ${retrievalCases.length}`);
  console.log('Embedding queries before database connection: yes');
  console.log('Database writes: none');
  console.log('Database reset/reseed/migration/backfill: none\n');

  const embeddingService = new GeminiEmbeddingService(apiKey);
  const queryEmbeddings: number[][] = [];

  for (let index = 0; index < retrievalCases.length; index += 1) {
    const testCase = retrievalCases[index];
    console.log(`Embedding query ${index + 1}/${retrievalCases.length}: ${testCase.id}`);
    queryEmbeddings.push(await embeddingService.embedQuery(testCase.query));
  }

  console.log('\nAll query embeddings generated. Opening read-only database transaction.');

  const database = new DatabaseService();
  let identity: DatabaseIdentity | undefined;
  let caseResults: RetrievalCaseResult[] = [];

  try {
    caseResults = await database.readOnlyTransaction(async (client) => {
      await client.query(`SET LOCAL statement_timeout = '${STATEMENT_TIMEOUT}'`);
      await client.query(`SET LOCAL lock_timeout = '${LOCK_TIMEOUT}'`);
      await client.query(
        `SET LOCAL idle_in_transaction_session_timeout = '${IDLE_TRANSACTION_TIMEOUT}'`,
      );

      const identityResult = await client.query<DatabaseIdentity>(`
        SELECT
          current_database() AS database_name,
          current_user AS database_user,
          inet_server_addr()::text AS server_address,
          current_setting('transaction_read_only') AS transaction_read_only
      `);

      identity = identityResult.rows[0];

      if (!identity) {
        throw new Error('Database identity query returned no row.');
      }

      if (identity.database_name !== 'neondb') {
        throw new Error(
          `Connected database identity mismatch: expected neondb, received ${identity.database_name}.`,
        );
      }

      if (identity.transaction_read_only !== 'on') {
        throw new Error('Database transaction is not read-only; refusing retrieval.');
      }

      console.log('\nDatabase identity checks:');
      console.log(`Database name: ${identity.database_name}`);
      console.log(`Database user: ${identity.database_user}`);
      console.log(`Server address: ${identity.server_address ?? 'unavailable'}`);
      console.log(`Transaction read-only: ${identity.transaction_read_only}`);
      console.log(
        'Provider branch identity: not independently verified by PostgreSQL database identity.',
      );

      const results: RetrievalCaseResult[] = [];

      for (let index = 0; index < retrievalCases.length; index += 1) {
        const testCase = retrievalCases[index];
        const vector = `[${queryEmbeddings[index].join(',')}]`;

        const queryResult = await client.query<RetrievalRow>(
          RETRIEVAL_SQL,
          [vector, GEMINI_EMBEDDING_MODEL, MAX_CANDIDATES],
        );

        const rankedEvents = mapRankedEvents(queryResult.rows);
        const evaluated = evaluateRetrieval(testCase, rankedEvents);

        results.push({
          testCase,
          rankedEvents,
          metrics: evaluated.metrics,
          relevantCount: evaluated.relevantCount,
        });

        console.log(
          `Retrieved ${index + 1}/${retrievalCases.length}: ${testCase.id} (${rankedEvents.length} candidates)`,
        );
      }

      return results;
    });
  } finally {
    await database.onModuleDestroy();
  }

  if (!identity) {
    throw new Error('Database identity was not verified.');
  }

  const summary = summarizeRetrieval(
    caseResults.map((result) => ({
      relevantCount: result.relevantCount,
      metrics: result.metrics,
    })),
  );

  const output: RetrievalResultsFile = {
    version: 1,
    model: GEMINI_EMBEDDING_MODEL,
    dimensions: GEMINI_EMBEDDING_DIMENSIONS,
    updatedAt: new Date().toISOString(),
    methodology:
      'Vector retrieval only: Gemini query embeddings against production event and venue document embeddings using cosine distance. Event distance is the minimum of its event and venue embedding distances. Production candidate ordering and tie-breakers are preserved. No Gemini interpreter or ranker is evaluated. No similarity threshold is applied by the production retrieval SQL.',
    results: caseResults,
  };

  const outputPath = resolve(
    root,
    '0. tests/evaluation/semantic-retrieval/results.json',
  );
  writeFileSync(outputPath, `${JSON.stringify(output, null, 2)}\n`, 'utf8');

  console.log('\n=== Retrieval metrics (macro averages) ===');
  console.log(`Recall@1:       ${formatMetric(summary.recallAt1)}`);
  console.log(`Recall@3:       ${formatMetric(summary.recallAt3)}`);
  console.log(`Recall@5:       ${formatMetric(summary.recallAt5)}`);
  console.log(`Recall@8:       ${formatMetric(summary.recallAt8)}`);
  console.log(`Precision@1:    ${formatMetric(summary.precisionAt1)}`);
  console.log(`Precision@3:    ${formatMetric(summary.precisionAt3)}`);
  console.log(`Precision@5:    ${formatMetric(summary.precisionAt5)}`);
  console.log(`Precision@8:    ${formatMetric(summary.precisionAt8)}`);
  console.log(`MRR:            ${formatMetric(summary.reciprocalRank)}`);
  console.log(`nDCG@5:         ${formatMetric(summary.ndcgAt5)}`);
  console.log(`nDCG@8:         ${formatMetric(summary.ndcgAt8)}`);

  console.log('\n=== Per-query results ===');
  for (const result of caseResults) {
    const topIds = result.rankedEvents
      .slice(0, 5)
      .map((event) => event.eventId)
      .join(', ');

    console.log(
      `${result.testCase.id}: relevant=${result.relevantCount}, ` +
      `Recall@3=${formatMetric(result.metrics.recallAt3)}, ` +
      `MRR=${formatMetric(result.metrics.reciprocalRank)}, ` +
      `nDCG@5=${formatMetric(result.metrics.ndcgAt5)}, ` +
      `top event IDs=[${topIds}]`,
    );
  }

  console.log(`\nResults written to: ${outputPath}`);
  console.log('Database transaction: rolled back');
  console.log('Database pool: closed');
  console.log('No database writes were performed.');
  console.log(
    '\nInterpretation note: negative controls measure vector ranking only. ' +
    'Production retrieval has no distance threshold; downstream Gemini ranking ' +
    'is responsible for filtering irrelevant candidates.',
  );
}

export async function runRetrievalCli(args: string[]): Promise<void> {
  let mode: 'help' | 'run';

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

  try {
    await runEvaluation();
  } catch (error) {
    console.error(
      `Semantic retrieval evaluation failed: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
    process.exitCode = 1;
  }
}

if (require.main === module) {
  void runRetrievalCli(process.argv.slice(2)).catch((error: unknown) => {
    console.error(
      `Unexpected evaluator failure: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
    process.exitCode = 1;
  });
}
