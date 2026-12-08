import {
  existsSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from 'node:fs';
import { dirname, resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
import { GeminiEventSearchInterpreter } from '../../../4. backend/src/events/search/gemini-event-search-interpreter';
import { InvalidGeminiSearchPlanError } from '../../../4. backend/src/events/search/InvalidGeminiSearchPlanError';
import { GEMINI_MODEL } from '../../../4. backend/src/ai/gemini/constants/gemini.constants';
import { benchmarkCases } from './benchmark-cases';
import { evaluatePlan } from './evaluate-plan';
import { NaturalLanguageSearchPlan } from '../../../4. backend/src/types/search/natural-language-search.types';
import {
  BenchmarkCase,
  BenchmarkCategory,
  BenchmarkResult,
} from './benchmark-types';

const CATEGORIES: BenchmarkCategory[] = [
  'semantic-intent',
  'relative-date',
  'weekday-business-day',
  'time-constraint',
  'absolute-date',
  'combined-constraints',
];

const DEFAULT_DELAY_MS = 5000;
const DEFAULT_MAX_RETRIES = 3;
const MAX_BACKOFF_MS = 120000;

type ResultsFile = {
  version: 1;
  model: string;
  updatedAt: string;
  results: BenchmarkResult[];
};

function percentage(numerator: number, denominator: number): string {
  if (denominator === 0) return 'N/A';
  return `${((numerator / denominator) * 100).toFixed(1)}%`;
}

function countTrue(
  results: BenchmarkResult[],
  field: 'schemaValid' | 'structuralCorrect' | 'temporalCorrect' | 'resolutionCorrect',
): number {
  return results.filter((result) => result[field] === true).length;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolveSleep) => setTimeout(resolveSleep, ms));
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function isRateLimitError(error: unknown): boolean {
  const candidate = error as {
    status?: number;
    code?: number | string;
    message?: string;
  };

  return (
    candidate?.status === 429 ||
    candidate?.code === 429 ||
    candidate?.code === '429' ||
    /RESOURCE_EXHAUSTED|quota exceeded|rate.?limit|HTTP 429/i.test(
      errorMessage(error),
    )
  );
}

export function suggestedRetryDelay(error: unknown): number | null {
  const message = errorMessage(error);

  const retryDelayMatch = message.match(/retryDelay["']?\s*:\s*["']?(\d+(?:\.\d+)?)s/i);
  const retryInMatch = message.match(/retry in\s+(\d+(?:\.\d+)?)\s*s/i);
  const match = retryDelayMatch ?? retryInMatch;

  if (!match) return null;

  return Math.min(Number(match[1]) * 1000, MAX_BACKOFF_MS);
}

export function isCompleted(result: BenchmarkResult | undefined): boolean {
  return (
    result !== undefined &&
    result.schemaValid === true &&
    result.structuralCorrect !== false &&
    result.resolutionCorrect !== false
  );
}

function sameCase(
  saved: BenchmarkResult,
  current: (typeof benchmarkCases)[number],
): boolean {
  return (
    saved.testCase.id === current.id &&
    saved.testCase.description === current.description &&
    saved.testCase.category === current.category &&
    saved.testCase.reviewIntent === current.reviewIntent &&
    saved.testCase.query === current.query &&
    saved.testCase.referenceDate === current.referenceDate &&
    JSON.stringify(saved.testCase.expected) === JSON.stringify(current.expected) &&
    JSON.stringify(saved.testCase.expectedResolvedRange) ===
      JSON.stringify(current.expectedResolvedRange)
  );
}

export function loadResults(resultsPath: string): Map<string, BenchmarkResult> {
  if (!existsSync(resultsPath)) return new Map();

  const parsed = JSON.parse(
    readFileSync(resultsPath, 'utf8'),
  ) as ResultsFile;

  if (parsed.version !== 1 || !Array.isArray(parsed.results)) {
    throw new Error(
      `Unsupported or invalid benchmark results file: ${resultsPath}`,
    );
  }

  if (parsed.model !== GEMINI_MODEL) {
    throw new Error(
      `Results file uses model ${parsed.model}, but this run uses ${GEMINI_MODEL}. Use a separate GEMINI_BENCHMARK_RESULTS path to keep model results separate.`,
    );
  }

  const currentCases = new Map(
    benchmarkCases.map((testCase) => [testCase.id, testCase]),
  );
  const results = new Map<string, BenchmarkResult>();

  for (const result of parsed.results) {
    const currentCase = currentCases.get(result.testCase?.id);

    if (currentCase && sameCase(result, currentCase)) {
      const refreshedResult =
        result.schemaValid === true && result.actual !== undefined
          ? {
              ...result,
              resolutionCorrect: evaluatePlan(
                currentCase,
                result.actual,
              ).resolutionCorrect,
            }
          : result;

      results.set(result.testCase.id, refreshedResult);
    }
  }

  return results;
}

export function saveResults(
  resultsPath: string,
  results: Map<string, BenchmarkResult>,
): void {
  mkdirSync(dirname(resultsPath), { recursive: true });

  const payload: ResultsFile = {
    version: 1,
    model: GEMINI_MODEL,
    updatedAt: new Date().toISOString(),
    results: benchmarkCases
      .filter((testCase) => results.has(testCase.id))
      .map((testCase) => results.get(testCase.id)!),
  };

  const temporaryPath = `${resultsPath}.tmp`;
  writeFileSync(temporaryPath, JSON.stringify(payload, null, 2) + '\n');
  renameSync(temporaryPath, resultsPath);
}


type PendingCaseDependencies = {
  interpret: (
    testCase: BenchmarkCase,
  ) => Promise<NaturalLanguageSearchPlan>;
  now: () => number;
  sleep: (ms: number) => Promise<void>;
  save: (results: Map<string, BenchmarkResult>) => void;
  log: (message: string) => void;
};

export async function processPendingCases(
  cases: BenchmarkCase[],
  results: Map<string, BenchmarkResult>,
  delayMs: number,
  maxRetries: number,
  dependencies: PendingCaseDependencies,
): Promise<void> {
  let lastRequestAt = 0;

  for (const testCase of cases) {
    let attempt = 0;
    let finished = false;

    dependencies.log(
      `RUNNING ${testCase.id} — ${testCase.description} [${testCase.category}]`,
    );

    while (!finished) {
      const elapsed = dependencies.now() - lastRequestAt;
      const waitMs = Math.max(0, delayMs - elapsed);

      if (waitMs > 0) {
        dependencies.log(
          `Waiting ${(waitMs / 1000).toFixed(1)}s before next request...`,
        );
        await dependencies.sleep(waitMs);
      }

      lastRequestAt = dependencies.now();

      try {
        const actual = await dependencies.interpret(testCase);
        const result = evaluatePlan(testCase, actual);
        results.set(testCase.id, result);
        dependencies.save(results);

        const status =
          result.structuralCorrect === null
            ? 'REVIEW'
            : result.structuralCorrect
              ? 'PASS'
              : 'FAIL';

        dependencies.log(
          `${status} ${testCase.id} — ${testCase.description} [${testCase.category}]`,
        );

        if (result.structuralCorrect === false) {
          dependencies.log(`  Query: ${testCase.query}`);
          dependencies.log(`  Expected: ${JSON.stringify(testCase.expected)}`);
          dependencies.log(`  Actual:   ${JSON.stringify(actual)}`);
        }

        if (testCase.reviewIntent) {
          dependencies.log(
            `  Intent review: ${actual.intent ?? '(no intent returned)'}`,
          );
        }

        finished = true;
      } catch (error) {
        const message = errorMessage(error);

        if (isRateLimitError(error) && attempt < maxRetries) {
          const exponentialDelay = Math.min(
            delayMs * 2 ** (attempt + 1),
            MAX_BACKOFF_MS,
          );
          const serverDelay = suggestedRetryDelay(error) ?? 0;
          const retryDelay = Math.max(exponentialDelay, serverDelay);

          attempt += 1;
          dependencies.log(
            `RATE LIMITED ${testCase.id} — ${testCase.description}; retry ${attempt}/${maxRetries} in ${(retryDelay / 1000).toFixed(1)}s`,
          );
          await dependencies.sleep(retryDelay);
          continue;
        }

        const invalidPlan = error instanceof InvalidGeminiSearchPlanError;

        results.set(testCase.id, {
          testCase,
          schemaValid: invalidPlan ? false : null,
          structuralCorrect: null,
          temporalCorrect: null,
          resolutionCorrect: null,
          errorType: invalidPlan ? 'invalid-plan' : 'execution',
          errors: [message],
        });
        dependencies.save(results);

        dependencies.log(
          `${invalidPlan ? 'INVALID PLAN' : 'EXECUTION ERROR'} ${testCase.id} — ${testCase.description} [${testCase.category}]`,
        );
        dependencies.log(`  ${message}`);
        finished = true;
      }
    }
  }
}

async function main(): Promise<void> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is required to run the Gemini benchmark.');
  }

  const limitArgument = process.argv.find((argument) =>
    argument.startsWith('--limit='),
  );
  const limit = limitArgument
    ? Number(limitArgument.slice('--limit='.length))
    : benchmarkCases.length;

  const startIndexArgument = process.argv.find((argument) =>
    argument.startsWith('--start-index='),
  );
  const startIndex = startIndexArgument
    ? Number(startIndexArgument.slice('--start-index='.length))
    : 0;

  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error('--limit must be a positive integer.');
  }
  if (!Number.isInteger(startIndex) || startIndex < 0) {
    throw new Error('--start-index must be a non-negative integer.');
  }

  const delayMs = Number(
    process.env.GEMINI_BENCHMARK_DELAY_MS ?? DEFAULT_DELAY_MS,
  );
  const maxRetries = Number(
    process.env.GEMINI_BENCHMARK_MAX_RETRIES ?? DEFAULT_MAX_RETRIES,
  );

  if (!Number.isFinite(delayMs) || delayMs < 0) {
    throw new Error('GEMINI_BENCHMARK_DELAY_MS must be a non-negative number.');
  }
  if (!Number.isInteger(maxRetries) || maxRetries < 0) {
    throw new Error(
      'GEMINI_BENCHMARK_MAX_RETRIES must be a non-negative integer.',
    );
  }

  const resultsPath = resolve(
    process.env.GEMINI_BENCHMARK_RESULTS ??
      '0. tests/evaluation/gemini-search/results.json',
  );
  const cases = benchmarkCases.slice(startIndex, startIndex + limit);
  const results = loadResults(resultsPath);

  const alreadyComplete = cases.filter((testCase) =>
    isCompleted(results.get(testCase.id)),
  );
  const pendingCases = cases.filter(
    (testCase) => !isCompleted(results.get(testCase.id)),
  );

  console.log('Gemini Natural-Language Search Evaluation');
  console.log(`Model: ${GEMINI_MODEL}`);
  console.log(`Selected cases: ${cases.length}/${benchmarkCases.length}`);
  console.log(`Starting at case index: ${startIndex}`);
  console.log(`Already completed: ${alreadyComplete.length}`);
  console.log(`Remaining cases: ${pendingCases.length}`);
  console.log(`Request spacing: ${delayMs}ms`);
  console.log(`Maximum 429 retries: ${maxRetries}`);
  console.log(`Results file: ${resultsPath}`);
  console.log('');

  await processPendingCases(
    pendingCases,
    results,
    delayMs,
    maxRetries,
    {
      interpret: (testCase) => {
        const interpreter = new GeminiEventSearchInterpreter(
          apiKey,
          undefined,
          () => new Date(testCase.referenceDate),
        );
        return interpreter.interpret(testCase.query);
      },
      now: () => Date.now(),
      sleep,
      save: (currentResults) => saveResults(resultsPath, currentResults),
      log: (message) => console.log(message),
    },
  );

  const selectedResults = cases
    .map((testCase) => results.get(testCase.id))
    .filter((result): result is BenchmarkResult => result !== undefined);

  const schemaResults = selectedResults.filter(
    (result) => result.schemaValid !== null,
  );
  const structuralResults = selectedResults.filter(
    (result) => result.structuralCorrect !== null,
  );
  const temporalResults = selectedResults.filter(
    (result) => result.temporalCorrect !== null,
  );
  const resolutionResults = selectedResults.filter(
    (result) => result.resolutionCorrect !== null,
  );

  const schemaValid = countTrue(selectedResults, 'schemaValid');
  const structuralCorrect = countTrue(selectedResults, 'structuralCorrect');
  const temporalCorrect = countTrue(selectedResults, 'temporalCorrect');
  const resolutionCorrect = countTrue(selectedResults, 'resolutionCorrect');

  const invalidPlans = selectedResults.filter(
    (result) => result.errorType === 'invalid-plan',
  );
  const executionErrors = selectedResults.filter(
    (result) => result.errorType === 'execution',
  );

  console.log('\n========== OVERALL RESULTS ==========');
  console.log(
    `Schema validity: ${schemaValid}/${schemaResults.length} (${percentage(schemaValid, schemaResults.length)})`,
  );
  console.log(
    `Structured accuracy: ${structuralCorrect}/${structuralResults.length} (${percentage(structuralCorrect, structuralResults.length)})`,
  );
  console.log(
    `Temporal interpretation accuracy: ${temporalCorrect}/${temporalResults.length} (${percentage(temporalCorrect, temporalResults.length)})`,
  );
  console.log(
    `Date resolution accuracy: ${resolutionCorrect}/${resolutionResults.length} (${percentage(resolutionCorrect, resolutionResults.length)})`,
  );
  console.log(`Invalid plans: ${invalidPlans.length}`);
  console.log(`Execution/API errors: ${executionErrors.length}`);
  console.log(
    `Not scored (e.g. semantic review): ${selectedResults.filter((result) => result.structuralCorrect === null && !result.errorType).length}`,
  );

  console.log('\n========== CATEGORY RESULTS ==========');

  for (const category of CATEGORIES) {
    const categoryResults = selectedResults.filter(
      (result) => result.testCase.category === category,
    );
    const scored = categoryResults.filter(
      (result) => result.structuralCorrect !== null,
    );
    const correct = countTrue(scored, 'structuralCorrect');
    const valid = countTrue(categoryResults, 'schemaValid');
    const knownSchema = categoryResults.filter(
      (result) => result.schemaValid !== null,
    );

    if (scored.length === 0) {
      console.log(
        `${category}: manual review (${categoryResults.length} cases); schema valid ${valid}/${knownSchema.length}`,
      );
    } else {
      console.log(
        `${category}: ${correct}/${scored.length} correct (${percentage(correct, scored.length)}); schema valid ${valid}/${knownSchema.length}`,
      );
    }
  }

  console.log('\n========== FAILURE SUMMARY ==========');

  const failures = selectedResults.filter(
    (result) =>
      result.structuralCorrect === false ||
      result.resolutionCorrect === false ||
      result.errorType !== undefined,
  );

  if (failures.length === 0) {
    console.log('No scored structural, date-resolution, or execution failures.');
  } else {
    for (const failure of failures) {
      console.log(
        `${failure.testCase.id} — ${failure.testCase.description}: ${failure.testCase.query}`,
      );
      console.log(`  Expected: ${JSON.stringify(failure.testCase.expected)}`);
      if (failure.resolutionCorrect === false) {
        console.log(
          `  Expected resolved range: ${JSON.stringify(failure.testCase.expectedResolvedRange)}`,
        );
      }
      console.log(`  Actual: ${JSON.stringify(failure.actual ?? failure.errors)}`);
    }
  }

  const untested = cases.filter((testCase) => !results.has(testCase.id));
  console.log(`\nUntested cases: ${untested.length}`);
  console.log(`Saved results: ${resultsPath}`);
  console.log(
    '\nSuccessful cases are persisted and skipped on the next run. Failed cases are retried on the next run.',
  );

  if (
    invalidPlans.length > 0 ||
    executionErrors.length > 0 ||
    structuralResults.some((result) => result.structuralCorrect === false) ||
    resolutionResults.some((result) => result.resolutionCorrect === false) ||
    untested.length > 0
  ) {
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
