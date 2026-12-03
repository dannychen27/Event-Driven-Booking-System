import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from 'node:fs';
import { dirname, resolve } from 'node:path';
import { GeminiEventSearchInterpreter } from '../../../4. backend/src/events/search/gemini-event-search-interpreter';
import { InvalidGeminiSearchPlanError } from '../../../4. backend/src/events/search/InvalidGeminiSearchPlanError';
import { GEMINI_MODEL } from '../../../4. backend/src/ai/gemini/constants/gemini.constants';
import { holdoutCases, HOLDOUT_REFERENCE_DATE } from './holdout-cases';
import { evaluateHoldoutPlan } from './holdout-evaluator';
import {
  HoldoutCase,
  HoldoutResult,
  HoldoutResultsFile,
} from './holdout-types';

const DELAY_MS = 5000;
const MAX_RETRIES = 3;
const MAX_BACKOFF_MS = 120000;
const RESULTS_PATH = resolve(
  process.env.GEMINI_HOLDOUT_RESULTS ??
    '0. tests/evaluation/gemini-search/holdout-results.json',
);

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isRateLimitError(error: unknown): boolean {
  const candidate = error as { status?: number; code?: number | string };
  return (
    candidate?.status === 429 ||
    candidate?.code === 429 ||
    candidate?.code === '429' ||
    /RESOURCE_EXHAUSTED|quota exceeded|rate.?limit|HTTP 429/i.test(errorMessage(error))
  );
}

function retryDelay(error: unknown, attempt: number): number {
  const message = errorMessage(error);
  const match = message.match(/retryDelay["']?\s*:\s*["']?(\d+(?:\.\d+)?)s/i)
    ?? message.match(/retry in\s+(\d+(?:\.\d+)?)\s*s/i);

  return match
    ? Math.min(Number(match[1]) * 1000, MAX_BACKOFF_MS)
    : Math.min(DELAY_MS * 2 ** (attempt + 1), MAX_BACKOFF_MS);
}

function sameCase(a: HoldoutCase, b: HoldoutCase): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function saveResults(results: Map<string, HoldoutResult>): void {
  mkdirSync(dirname(RESULTS_PATH), { recursive: true });

  const payload: HoldoutResultsFile = {
    version: 1,
    model: GEMINI_MODEL,
    updatedAt: new Date().toISOString(),
    referenceDate: HOLDOUT_REFERENCE_DATE,
    results: holdoutCases
      .filter((testCase) => results.has(testCase.id))
      .map((testCase) => results.get(testCase.id)!),
  };

  const temporaryPath = `${RESULTS_PATH}.tmp`;
  writeFileSync(temporaryPath, JSON.stringify(payload, null, 2) + '\n');
  renameSync(temporaryPath, RESULTS_PATH);
}

function loadResults(): Map<string, HoldoutResult> {
  if (!existsSync(RESULTS_PATH)) return new Map();

  const parsed = JSON.parse(readFileSync(RESULTS_PATH, 'utf8')) as HoldoutResultsFile;

  if (
    parsed.version !== 1 ||
    parsed.model !== GEMINI_MODEL ||
    parsed.referenceDate !== HOLDOUT_REFERENCE_DATE ||
    !Array.isArray(parsed.results)
  ) {
    throw new Error('Existing holdout results have incompatible metadata.');
  }

  const currentCases = new Map(holdoutCases.map((item) => [item.id, item]));
  const results = new Map<string, HoldoutResult>();

  for (const result of parsed.results) {
    const current = currentCases.get(result.testCase?.id);
    if (current && sameCase(result.testCase, current)) {
      results.set(current.id, result);
    }
  }

  return results;
}

function isFinished(result: HoldoutResult | undefined): boolean {
  // Valid model outputs and invalid plans are completed benchmark results.
  // API/execution errors are retried on a later run.
  return (
    (result?.schemaValid === true && result.actual !== undefined) ||
    result?.errorType === 'invalid-plan'
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolveSleep) => setTimeout(resolveSleep, ms));
}

async function main(): Promise<void> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey?.trim()) {
    throw new Error('GEMINI_API_KEY is missing from the environment.');
  }

  const interpreter = new GeminiEventSearchInterpreter(
    apiKey,
    undefined,
    () => new Date(HOLDOUT_REFERENCE_DATE),
  );

  const results = loadResults();
  let lastRequestAt = 0;

  for (const testCase of holdoutCases) {
    if (isFinished(results.get(testCase.id))) {
      console.log(`SKIP ${testCase.id} — already evaluated`);
      continue;
    }

    console.log(`RUN ${testCase.id} [${testCase.category}] — ${testCase.query}`);

    let attempt = 0;
    let finished = false;

    while (!finished) {
      const waitMs = Math.max(0, DELAY_MS - (Date.now() - lastRequestAt));
      if (waitMs > 0) await sleep(waitMs);
      lastRequestAt = Date.now();

      try {
        const actual = await interpreter.interpret(testCase.query);
        const result = evaluateHoldoutPlan(testCase, actual);
        results.set(testCase.id, result);
        saveResults(results);

        console.log(
          `${testCase.scoring === 'manual'
            ? 'MANUAL REVIEW'
            : result.structuralCorrect
              ? 'PASS'
              : 'FAIL'} ${testCase.id}`,
        );
        if (testCase.scoring === 'manual') {
          console.log(`  Review criteria: ${testCase.reviewCriteria?.join(' ')}`);
          console.log(`  Actual: ${JSON.stringify(actual)}`);
        } else if (
          result.structuralCorrect === false ||
          result.resolutionCorrect === false
        ) {
          console.log(`  Expected: ${JSON.stringify(testCase.expected)}`);
          console.log(`  Actual:   ${JSON.stringify(actual)}`);
        }

        finished = true;
      } catch (error) {
        const message = errorMessage(error);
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
        saveResults(results);

        if (isRateLimitError(error) && attempt < MAX_RETRIES) {
          const delay = retryDelay(error, attempt);
          attempt += 1;
          console.log(`Rate limited; retrying ${testCase.id} in ${Math.ceil(delay / 1000)}s`);
          await sleep(delay);
          continue;
        }

        console.log(`ERROR ${testCase.id}: ${message}`);
        finished = true;
      }
    }
  }

  const selected = holdoutCases
    .map((testCase) => results.get(testCase.id))
    .filter((result): result is HoldoutResult => result !== undefined);

  const objective = selected.filter((result) => result.testCase.scoring === 'objective');
  const manual = selected.filter((result) => result.testCase.scoring === 'manual');

  const countTrue = (items: HoldoutResult[], field: 'schemaValid' | 'structuralCorrect' | 'temporalCorrect' | 'resolutionCorrect') =>
    items.filter((item) => item[field] === true).length;
  const countScored = (items: HoldoutResult[], field: 'structuralCorrect' | 'temporalCorrect' | 'resolutionCorrect') =>
    items.filter((item) => item[field] !== null).length;

  console.log('\n========== HOLDOUT SUMMARY ==========');
  console.log(`Saved results: ${RESULTS_PATH}`);
  console.log(`Completed: ${selected.length}/${holdoutCases.length}`);
  console.log(`Objective cases: ${objective.length}`);
  console.log(`Manual-review cases: ${manual.length}`);
  console.log(`Schema valid: ${countTrue(selected, 'schemaValid')}/${selected.filter((r) => r.schemaValid !== null).length}`);
  console.log(`Structural: ${countTrue(objective, 'structuralCorrect')}/${countScored(objective, 'structuralCorrect')}`);
  console.log(`Temporal: ${countTrue(objective, 'temporalCorrect')}/${countScored(objective, 'temporalCorrect')}`);
  console.log(`Date resolution: ${countTrue(objective, 'resolutionCorrect')}/${countScored(objective, 'resolutionCorrect')}`);

  for (const category of [
    'temporal-paraphrase',
    'ambiguous',
    'combined-constraints',
    'contradictory',
    'semantic-intent',
    'out-of-scope',
  ] as const) {
    const categoryResults = selected.filter((result) => result.testCase.category === category);
    const passed = categoryResults.filter((result) => result.structuralCorrect === true).length;
    const scored = categoryResults.filter((result) => result.structuralCorrect !== null).length;
    const validOutputs = categoryResults.filter(
      (result) => result.schemaValid === true && result.actual !== undefined,
    ).length;

    const invalidPlans = categoryResults.filter(
      (result) => result.errorType === 'invalid-plan',
    ).length;

    const executionErrors = categoryResults.filter(
      (result) => result.errorType === 'execution',
    ).length;

    if (categoryResults.some((result) => result.testCase.scoring === 'manual')) {
      console.log(
        `${category}: ${validOutputs} outputs for manual review, ` +
        `${invalidPlans} invalid plans, ${executionErrors} execution errors`,
      );
    } else {
      console.log(
        `${category}: ${passed}/${scored} objective, ` +
        `${executionErrors} execution errors`,
      );
    }
  }

  const failures = selected.filter(
    (result) =>
      result.errorType !== undefined ||
      result.structuralCorrect === false ||
      result.resolutionCorrect === false,
  );
  console.log(`Objective failures / execution errors: ${failures.length}`);
  console.log(`Untested: ${holdoutCases.length - selected.length}`);

  if (selected.length !== holdoutCases.length || failures.length > 0) {
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error(errorMessage(error));
    process.exitCode = 1;
  });
}
