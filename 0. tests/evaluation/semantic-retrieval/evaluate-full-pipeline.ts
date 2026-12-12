import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from 'node:fs';
import { dirname, resolve } from 'node:path';

import { retrievalCases } from './retrieval-cases';
import {
  evaluateFullPipelineRanking,
  evaluateNegativeControl,
  summarizeFullPipelineRanking,
  summarizeNegativeControls,
} from './full-pipeline-metrics';
import type { NegativeControlEvaluation } from './full-pipeline-metrics';
import type { RankingEvaluation } from './ranking-metrics';
import type { RetrievalCase } from './retrieval-types';

const API_URL =
  'https://event-booking-backend-ecxz.onrender.com/events/natural-language-search';
const APPROVED_ORIGIN = 'https://event-booking-backend-ecxz.onrender.com';
const APPROVED_PATH = '/events/natural-language-search';

const DEFAULT_DELAY_MS = 15_000;
const DEFAULT_MAX_RETRIES = 3;
const MAX_BACKOFF_MS = 120_000;
const REQUEST_TIMEOUT_MS = 30_000;
const RESULTS_PATH =
  '0. tests/evaluation/semantic-retrieval/full-pipeline-results.json';

type ApiResponseStatus = 'success' | 'clarification_required';

type FullPipelineCaseResult = {
  testCase: RetrievalCase;
  responseStatus: ApiResponseStatus;
  returnedEventIds: number[];
  ranking: RankingEvaluation;
  negativeControl?: NegativeControlEvaluation;
  completedAt: string;
};

type FailedCaseResult = {
  testCase: RetrievalCase;
  errorType: 'execution';
  errors: string[];
  failedAt: string;
};

type CaseResult = FullPipelineCaseResult | FailedCaseResult;

type ResultsFile = {
  version: 1;
  endpoint: string;
  methodology: string;
  updatedAt: string;
  results: CaseResult[];
};

type ApiSearchResponse =
  | {
      status: 'success';
      events: Array<{ id: number }>;
      appliedFilters: unknown;
    }
  | {
      status: 'clarification_required';
      conflicts: unknown[];
    };

type PendingDependencies = {
  request: (testCase: RetrievalCase) => Promise<ApiSearchResponse>;
  now: () => number;
  sleep: (ms: number) => Promise<void>;
  save: (results: Map<string, CaseResult>) => void;
  log: (message: string) => void;
};

class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly retryAfterMs?: number,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolveSleep) => setTimeout(resolveSleep, ms));
}

function isNegativeControl(testCase: RetrievalCase): boolean {
  return testCase.category === 'negative-control';
}

function isCompleted(result: CaseResult | undefined): result is FullPipelineCaseResult {
  return result !== undefined && 'responseStatus' in result;
}

function sameCase(saved: RetrievalCase, current: RetrievalCase): boolean {
  return (
    saved.id === current.id &&
    saved.category === current.category &&
    saved.query === current.query &&
    JSON.stringify(saved.relevance) === JSON.stringify(current.relevance)
  );
}

function validateEndpoint(): void {
  const endpoint = new URL(API_URL);

  if (
    endpoint.protocol !== 'https:' ||
    endpoint.origin !== APPROVED_ORIGIN ||
    endpoint.pathname !== APPROVED_PATH ||
    endpoint.search !== '' ||
    endpoint.hash !== ''
  ) {
    throw new Error('Refusing to use an endpoint outside the explicit allowlist.');
  }
}

function retryAfterFromHeader(value: string | null): number | null {
  if (!value) return null;

  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.min(seconds * 1000, MAX_BACKOFF_MS);
  }

  const date = Date.parse(value);
  if (!Number.isNaN(date)) {
    return Math.min(Math.max(0, date - Date.now()), MAX_BACKOFF_MS);
  }

  return null;
}

function retryDelayFromBody(body: string): number | null {
  const match =
    body.match(/retryDelay["']?\s*:\s*["']?(\d+(?:\.\d+)?)s/i) ??
    body.match(/retry in\s+(\d+(?:\.\d+)?)\s*s/i);

  return match
    ? Math.min(Number(match[1]) * 1000, MAX_BACKOFF_MS)
    : null;
}

function isRateLimitError(error: unknown): boolean {
  return (
    error instanceof ApiRequestError && error.status === 429
  ) || /HTTP 429|rate.?limit|too many requests/i.test(errorMessage(error));
}

function suggestedRetryDelay(error: unknown): number | null {
  if (error instanceof ApiRequestError && error.retryAfterMs !== undefined) {
    return error.retryAfterMs;
  }

  return retryDelayFromBody(errorMessage(error));
}

async function requestSearch(
  testCase: RetrievalCase,
): Promise<ApiSearchResponse> {
  validateEndpoint();

  let response: Response;
  try {
    response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ query: testCase.query }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    throw new ApiRequestError(
      `Network/request failure: ${errorMessage(error)}`,
    );
  }

  const body = await response.text();

  if (!response.ok) {
    const retryAfter = retryAfterFromHeader(
      response.headers.get('retry-after'),
    );
    const bodyDelay = retryDelayFromBody(body);

    throw new ApiRequestError(
      `HTTP ${response.status}`,
      response.status,
      retryAfter ?? bodyDelay ?? undefined,
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    throw new ApiRequestError('API returned a non-JSON response.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new ApiRequestError('API returned an invalid response object.');
  }

  const candidate = parsed as Record<string, unknown>;

  if (candidate.status === 'success') {
    if (!Array.isArray(candidate.events)) {
      throw new ApiRequestError('Success response did not contain an events array.');
    }

    const ids: number[] = [];
    for (const event of candidate.events) {
      if (
        !event ||
        typeof event !== 'object' ||
        !Number.isSafeInteger((event as { id?: unknown }).id) ||
        (event as { id: number }).id <= 0
      ) {
        throw new ApiRequestError(
          'Success response contained an event without a valid numeric ID.',
        );
      }

      ids.push((event as { id: number }).id);
    }

    if (new Set(ids).size !== ids.length) {
      throw new ApiRequestError('API returned duplicate event IDs.');
    }

    return parsed as ApiSearchResponse;
  }

  if (
    candidate.status === 'clarification_required' &&
    Array.isArray(candidate.conflicts)
  ) {
    return parsed as ApiSearchResponse;
  }

  throw new ApiRequestError('API response did not match the documented response contract.');
}

function loadResults(resultsPath: string): Map<string, CaseResult> {
  if (!existsSync(resultsPath)) return new Map();

  const parsed = JSON.parse(readFileSync(resultsPath, 'utf8')) as ResultsFile;

  if (
    parsed.version !== 1 ||
    parsed.endpoint !== API_URL ||
    !Array.isArray(parsed.results)
  ) {
    throw new Error(
      `Invalid or incompatible full-pipeline results file: ${resultsPath}`,
    );
  }

  const currentCases = new Map(retrievalCases.map((item) => [item.id, item]));
  const results = new Map<string, CaseResult>();

  for (const result of parsed.results) {
    const current = currentCases.get(result.testCase?.id);
    if (!current || !sameCase(result.testCase, current)) continue;
    results.set(current.id, result);
  }

  return results;
}

function saveResults(
  resultsPath: string,
  results: Map<string, CaseResult>,
): void {
  mkdirSync(dirname(resultsPath), { recursive: true });

  const payload: ResultsFile = {
    version: 1,
    endpoint: API_URL,
    methodology:
      'End-to-end natural-language search via the deployed HTTP API. Ranking is evaluated using final returned event IDs in API order. A clarification_required response is recorded distinctly and contributes an empty event ranking. Negative controls measure whether the final pipeline returns zero events. No direct database access is performed.',
    updatedAt: new Date().toISOString(),
    results: retrievalCases
      .filter((testCase) => results.has(testCase.id))
      .map((testCase) => results.get(testCase.id)!),
  };

  const temporaryPath = `${resultsPath}.tmp`;
  writeFileSync(temporaryPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  renameSync(temporaryPath, resultsPath);
}

function evaluateResponse(
  testCase: RetrievalCase,
  response: ApiSearchResponse,
): FullPipelineCaseResult {
  const responseStatus = response.status;
  const returnedEventIds =
    response.status === 'success'
      ? response.events.map((event) => event.id)
      : [];

  const ranking = evaluateFullPipelineRanking(testCase, returnedEventIds);

  return {
    testCase,
    responseStatus,
    returnedEventIds,
    ranking,
    ...(isNegativeControl(testCase)
      ? { negativeControl: evaluateNegativeControl(returnedEventIds) }
      : {}),
    completedAt: new Date().toISOString(),
  };
}

async function processPendingCases(
  cases: RetrievalCase[],
  results: Map<string, CaseResult>,
  delayMs: number,
  maxRetries: number,
  dependencies: PendingDependencies,
): Promise<void> {
  let lastRequestAt = 0;

  for (const testCase of cases) {
    let attempt = 0;
    let finished = false;

    dependencies.log(`RUNNING ${testCase.id} [${testCase.category}]`);

    while (!finished) {
      const elapsed = dependencies.now() - lastRequestAt;
      const waitMs = Math.max(0, delayMs - elapsed);
      if (waitMs > 0) await dependencies.sleep(waitMs);

      lastRequestAt = dependencies.now();

      try {
        const response = await dependencies.request(testCase);
        const result = evaluateResponse(testCase, response);

        results.set(testCase.id, result);
        dependencies.save(results);

        const detail = isNegativeControl(testCase)
          ? `false-positive=${result.negativeControl?.falsePositive}, returned=${result.returnedEventIds.length}`
          : `Recall@3=${result.ranking.metrics.recallAt3?.toFixed(3) ?? 'n/a'}, MRR=${result.ranking.metrics.reciprocalRank?.toFixed(3) ?? 'n/a'}`;

        dependencies.log(
          `SAVED ${testCase.id} — ${response.status}; ${detail}`,
        );
        finished = true;
      } catch (error) {
        if (isRateLimitError(error) && attempt < maxRetries) {
          const exponentialDelay = Math.min(
            delayMs * 2 ** (attempt + 1),
            MAX_BACKOFF_MS,
          );
          const serverDelay = suggestedRetryDelay(error) ?? 0;
          const retryDelay = Math.max(exponentialDelay, serverDelay);

          attempt += 1;
          dependencies.log(
            `RATE LIMITED ${testCase.id}; retry ${attempt}/${maxRetries} in ${(retryDelay / 1000).toFixed(1)}s`,
          );
          await dependencies.sleep(retryDelay);
          continue;
        }

        results.set(testCase.id, {
          testCase,
          errorType: 'execution',
          errors: [errorMessage(error)],
          failedAt: new Date().toISOString(),
        });
        dependencies.save(results);
        dependencies.log(`EXECUTION ERROR ${testCase.id}: ${errorMessage(error)}`);
        finished = true;
      }
    }
  }
}

function formatMetric(value: number | null | undefined): string {
  return value == null ? 'n/a' : value.toFixed(3);
}

function printSummary(results: FullPipelineCaseResult[]): void {
  const positive = results.filter(
    (result) => !isNegativeControl(result.testCase),
  );
  const negative = results
    .map((result) => result.negativeControl)
    .filter((result): result is NegativeControlEvaluation => result !== undefined);

  const rankingSummary = summarizeFullPipelineRanking(
    positive.map((result) => result.ranking),
  );
  const negativeSummary = summarizeNegativeControls(negative);

  console.log('\n========== POSITIVE-QUERY RANKING ==========');
  for (const key of [
    'recallAt1',
    'recallAt3',
    'recallAt5',
    'recallAt8',
    'precisionAt1',
    'precisionAt3',
    'precisionAt5',
    'precisionAt8',
    'reciprocalRank',
    'ndcgAt5',
    'ndcgAt8',
  ] as const) {
    console.log(`${key}: ${formatMetric(rankingSummary[key])}`);
  }

  console.log('\n========== NEGATIVE-CONTROL RESULTS ==========');
  console.log(
    `Correct rejection rate: ${formatMetric(negativeSummary.correctRejectionRate)}`,
  );
  console.log(
    `False-positive rate: ${formatMetric(negativeSummary.falsePositiveRate)}`,
  );
  console.log(
    `Average returned events: ${formatMetric(negativeSummary.averageReturnedEventCount)}`,
  );
  console.log(`Evaluated negative controls: ${negativeSummary.evaluatedCount}`);

  console.log('\n========== PER-QUERY RESULTS ==========');
  for (const result of results) {
    const status =
      result.responseStatus === 'clarification_required'
        ? 'clarification_required'
        : 'success';
    console.log(
      `${result.testCase.id}: ${status}; event IDs=[${result.returnedEventIds.join(', ')}]`,
    );
  }
}

function parseArguments(args: string[]): {
  help: boolean;
  limit: number;
  startIndex: number;
} {
  if (args.includes('--help')) {
    if (args.length !== 1) {
      throw new Error('--help cannot be combined with other arguments.');
    }
    return { help: true, limit: retrievalCases.length, startIndex: 0 };
  }

  let limit = retrievalCases.length;
  let startIndex = 0;

  for (const arg of args) {
    if (arg.startsWith('--limit=')) {
      limit = Number(arg.slice('--limit='.length));
    } else if (arg.startsWith('--start-index=')) {
      startIndex = Number(arg.slice('--start-index='.length));
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error('--limit must be a positive integer.');
  }
  if (!Number.isInteger(startIndex) || startIndex < 0) {
    throw new Error('--start-index must be a non-negative integer.');
  }
  if (startIndex >= retrievalCases.length) {
    throw new Error(
      `--start-index must be less than the number of benchmark cases (${retrievalCases.length}).`,
    );
  }

  return { help: false, limit, startIndex };
}

function printUsage(): void {
  console.log(`
Full-pipeline natural-language search evaluation

Usage:
  npm run evaluate:full-pipeline
  npm run evaluate:full-pipeline -- --limit=2
  npm run evaluate:full-pipeline -- --start-index=4 --limit=3

The runner sends requests to the explicitly allowlisted deployed API.
Requests are spaced at least 15 seconds apart by default.
Results are incrementally saved and successful cases are skipped on resume.
Failed executions are retried on a later run.
No direct database access or database writes are performed.
`);
}

async function main(args: string[]): Promise<void> {
  const options = parseArguments(args);
  if (options.help) {
    printUsage();
    return;
  }

  const root = process.cwd();
  if (
    !existsSync(resolve(root, 'package.json')) ||
    !existsSync(resolve(root, '0. tests/evaluation/semantic-retrieval/retrieval-cases.ts'))
  ) {
    throw new Error('Run this command from the project root.');
  }

  validateEndpoint();

  const delayMs = Number(process.env.FULL_PIPELINE_DELAY_MS ?? DEFAULT_DELAY_MS);
  const maxRetries = Number(
    process.env.FULL_PIPELINE_MAX_RETRIES ?? DEFAULT_MAX_RETRIES,
  );

  if (!Number.isFinite(delayMs) || delayMs < 15_000) {
    throw new Error(
      'FULL_PIPELINE_DELAY_MS must be at least 15000 to respect the API rate limit.',
    );
  }
  if (!Number.isInteger(maxRetries) || maxRetries < 0) {
    throw new Error('FULL_PIPELINE_MAX_RETRIES must be a non-negative integer.');
  }

  const resultsPath = resolve(root, RESULTS_PATH);
  const selectedCases = retrievalCases.slice(
    options.startIndex,
    options.startIndex + options.limit,
  );
  const results = loadResults(resultsPath);
  const completed = selectedCases.filter((item) =>
    isCompleted(results.get(item.id)),
  );
  const pending = selectedCases.filter(
    (item) => !isCompleted(results.get(item.id)),
  );

  console.log('Full-pipeline natural-language search evaluation');
  console.log(`Endpoint: ${API_URL}`);
  console.log('Endpoint allowlist: PASS');
  console.log(`Selected cases: ${selectedCases.length}/${retrievalCases.length}`);
  console.log(`Already completed: ${completed.length}`);
  console.log(`Remaining cases: ${pending.length}`);
  console.log(`Request spacing: ${delayMs}ms`);
  console.log(`Maximum 429 retries: ${maxRetries}`);
  console.log(`Request timeout: ${REQUEST_TIMEOUT_MS}ms`);
  console.log(`Results file: ${resultsPath}`);
  console.log('Database access: none');
  console.log('');

  await processPendingCases(pending, results, delayMs, maxRetries, {
    request: requestSearch,
    now: () => Date.now(),
    sleep,
    save: (current) => saveResults(resultsPath, current),
    log: (message) => console.log(message),
  });

  const selectedResults = selectedCases
    .map((item) => results.get(item.id))
    .filter(
      (result): result is FullPipelineCaseResult => isCompleted(result),
    );

  printSummary(selectedResults);

  const failures = selectedCases.filter(
    (item) => !isCompleted(results.get(item.id)),
  );

  console.log(`\nCompleted cases: ${selectedResults.length}/${selectedCases.length}`);
  console.log(`Failed/uncompleted cases: ${failures.length}`);
  console.log(`Saved results: ${resultsPath}`);
  console.log('No direct database access or database writes were performed.');

  if (failures.length > 0) process.exitCode = 1;
}

export {
  parseArguments,
  evaluateResponse,
  isCompleted,
  isNegativeControl,
  isRateLimitError,
  loadResults,
  processPendingCases,
  requestSearch,
  saveResults,
  suggestedRetryDelay,
};

if (require.main === module) {
  main(process.argv.slice(2)).catch((error: unknown) => {
    console.error(
      `Full-pipeline evaluation failed: ${errorMessage(error)}`,
    );
    process.exitCode = 1;
  });
}
