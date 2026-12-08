import assert from 'node:assert/strict';
import {
  mkdtempSync,
  readFileSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { GEMINI_MODEL } from '../../../4. backend/src/ai/gemini/constants/gemini.constants';
import { NaturalLanguageSearchPlan } from '../../../4. backend/src/types/search/natural-language-search.types';
import { benchmarkCases } from './benchmark-cases';
import {
  isCompleted,
  isRateLimitError,
  loadResults,
  processPendingCases,
  saveResults,
  suggestedRetryDelay,
} from './run-benchmark';
import { BenchmarkResult } from './benchmark-types';

function resultFor(
  index: number,
  overrides: Partial<BenchmarkResult> = {},
): BenchmarkResult {
  return {
    testCase: benchmarkCases[index],
    schemaValid: true,
    structuralCorrect: true,
    temporalCorrect: true,
    resolutionCorrect: true,
    errors: [],
    ...overrides,
  };
}

function expectedPlan(index: number): NaturalLanguageSearchPlan {
  return {
    ...benchmarkCases[index].expected,
  } as NaturalLanguageSearchPlan;
}

async function runSelfTest(): Promise<void> {
  const directory = mkdtempSync(join(tmpdir(), 'gemini-benchmark-test-'));
  const resultsPath = join(directory, 'results.json');

  try {
    console.log('========== RESUME ELIGIBILITY ==========');

    const successful = resultFor(0);
    const semanticReview = resultFor(1, {
      structuralCorrect: null,
      temporalCorrect: null,
    });
    const structuralFailure = resultFor(2, {
      structuralCorrect: false,
      temporalCorrect: false,
    });
    const apiFailure = resultFor(3, {
      schemaValid: null,
      structuralCorrect: null,
      temporalCorrect: null,
      errorType: 'execution',
      errors: ['simulated network failure'],
    });
    const resolutionFailure = resultFor(10, {
      resolutionCorrect: false,
    });

    assert.equal(isCompleted(successful), true);
    assert.equal(isCompleted(semanticReview), true);
    assert.equal(isCompleted(structuralFailure), false);
    assert.equal(isCompleted(apiFailure), false);
    assert.equal(isCompleted(resolutionFailure), false);

    console.log('PASS successful cases are eligible to be skipped');
    console.log('PASS semantic-review cases are treated as completed');
    console.log('PASS structural failures remain eligible for retry');
    console.log('PASS date-resolution failures remain eligible for retry');
    console.log('PASS API failures remain eligible for retry');

    console.log('\n========== INCREMENTAL PERSISTENCE ==========');

    const results = new Map<string, BenchmarkResult>();
    results.set(successful.testCase.id, successful);
    saveResults(resultsPath, results);

    let persisted = JSON.parse(readFileSync(resultsPath, 'utf8'));
    assert.equal(persisted.model, GEMINI_MODEL);
    assert.equal(persisted.results.length, 1);
    console.log('PASS first completed result is persisted');

    results.set(semanticReview.testCase.id, semanticReview);
    results.set(structuralFailure.testCase.id, structuralFailure);
    results.set(apiFailure.testCase.id, apiFailure);
    saveResults(resultsPath, results);

    persisted = JSON.parse(readFileSync(resultsPath, 'utf8'));
    assert.equal(persisted.results.length, 4);
    console.log('PASS subsequent results, including failures, are persisted');

    const loaded = loadResults(resultsPath);
    assert.equal(loaded.size, 4);
    assert.equal(isCompleted(loaded.get(successful.testCase.id)), true);
    assert.equal(isCompleted(loaded.get(semanticReview.testCase.id)), true);
    assert.equal(isCompleted(loaded.get(structuralFailure.testCase.id)), false);
    assert.equal(isCompleted(loaded.get(apiFailure.testCase.id)), false);
    console.log('PASS saved results load correctly for a resumed run');

    console.log('\n========== HTTP 429 RETRY DELAY ==========');

    const rateLimitError = new Error(
      JSON.stringify({
        error: {
          code: 429,
          status: 'RESOURCE_EXHAUSTED',
          details: [
            {
              '@type': 'type.googleapis.com/google.rpc.RetryInfo',
              retryDelay: '52s',
            },
          ],
        },
      }),
    );

    assert.equal(isRateLimitError(rateLimitError), true);
    assert.equal(suggestedRetryDelay(rateLimitError), 52000);
    console.log('PASS HTTP 429 is recognized');
    console.log("PASS Google's RetryInfo delay of 52 seconds is parsed");

    const retryInError = new Error('Please retry in 7.5 s');
    assert.equal(suggestedRetryDelay(retryInError), 7500);
    console.log('PASS textual retry delay is parsed');

    const cappedError = new Error('{"retryDelay":"180s"}');
    assert.equal(suggestedRetryDelay(cappedError), 120000);
    console.log('PASS retry delay is capped at 120 seconds');

    const ordinaryError = new Error('simulated internal error');
    assert.equal(isRateLimitError(ordinaryError), false);
    assert.equal(suggestedRetryDelay(ordinaryError), null);
    console.log('PASS ordinary errors are not classified as rate limits');

    console.log('\n========== ORCHESTRATION: RESUME FILTERING ==========');

    const resumeResults = new Map<string, BenchmarkResult>([
      [successful.testCase.id, successful],
      [semanticReview.testCase.id, semanticReview],
      [structuralFailure.testCase.id, structuralFailure],
      [apiFailure.testCase.id, apiFailure],
      [resolutionFailure.testCase.id, resolutionFailure],
    ]);

    const resumeCases = [
      successful.testCase,
      semanticReview.testCase,
      structuralFailure.testCase,
      apiFailure.testCase,
      resolutionFailure.testCase,
    ];
    const pendingResumeCases = resumeCases.filter(
      (testCase) => !isCompleted(resumeResults.get(testCase.id)),
    );

    const resumedIds: string[] = [];

    await processPendingCases(
      pendingResumeCases,
      resumeResults,
      0,
      0,
      {
        interpret: async (testCase) => {
          resumedIds.push(testCase.id);
          const index = benchmarkCases.findIndex(
            (candidate) => candidate.id === testCase.id,
          );
          return expectedPlan(index);
        },
        now: () => 100000,
        sleep: async () => {},
        save: () => {},
        log: () => {},
      },
    );

    assert.deepEqual(
      resumedIds,
      [
        structuralFailure.testCase.id,
        apiFailure.testCase.id,
        resolutionFailure.testCase.id,
      ],
    );
    assert.equal(isCompleted(resumeResults.get(structuralFailure.testCase.id)), true);
    assert.equal(isCompleted(resumeResults.get(apiFailure.testCase.id)), true);
    assert.equal(isCompleted(resumeResults.get(resolutionFailure.testCase.id)), true);
    console.log('PASS completed cases are skipped while structural, date-resolution, and API failures are retried');

    console.log('\n========== ORCHESTRATION: HTTP 429 RETRY ==========');

    const retryCase = benchmarkCases[10];
    const retrySleeps: number[] = [];
    const retryResults = new Map<string, BenchmarkResult>();
    let retryCalls = 0;
    let retryClock = 100000;

    await processPendingCases(
      [retryCase],
      retryResults,
      5000,
      3,
      {
        interpret: async () => {
          retryCalls += 1;

          if (retryCalls === 1) {
            throw rateLimitError;
          }

          return expectedPlan(10);
        },
        now: () => retryClock,
        sleep: async (ms) => {
          retrySleeps.push(ms);
          retryClock += ms;
        },
        save: () => {},
        log: () => {},
      },
    );

    assert.equal(retryCalls, 2);
    assert.deepEqual(retrySleeps, [52000]);
    assert.equal(isCompleted(retryResults.get(retryCase.id)), true);
    console.log('PASS a 429 response is retried after the server-suggested 52 seconds');

    console.log('\n========== ORCHESTRATION: INCREMENTAL SAVES ==========');

    const persistenceCases = [benchmarkCases[10], benchmarkCases[11]];
    const persistenceResults = new Map<string, BenchmarkResult>();
    const saveSnapshots: number[] = [];

    await processPendingCases(
      persistenceCases,
      persistenceResults,
      0,
      0,
      {
        interpret: async (testCase) => {
          const index = benchmarkCases.findIndex(
            (candidate) => candidate.id === testCase.id,
          );
          return expectedPlan(index);
        },
        now: () => 100000,
        sleep: async () => {},
        save: (currentResults) => {
          saveSnapshots.push(currentResults.size);
        },
        log: () => {},
      },
    );

    assert.deepEqual(saveSnapshots, [1, 2]);
    assert.equal(persistenceResults.size, 2);
    console.log('PASS results are saved after each successful interpretation');

    console.log('\n========== ORCHESTRATION: RETRY EXHAUSTION ==========');

    const exhaustedCase = benchmarkCases[12];
    const exhaustedResults = new Map<string, BenchmarkResult>();
    const exhaustedSleeps: number[] = [];
    const exhaustedSaveSnapshots: number[] = [];
    let exhaustedCalls = 0;
    let exhaustedClock = 100000;

    await processPendingCases(
      [exhaustedCase],
      exhaustedResults,
      5000,
      2,
      {
        interpret: async () => {
          exhaustedCalls += 1;
          throw rateLimitError;
        },
        now: () => exhaustedClock,
        sleep: async (ms) => {
          exhaustedSleeps.push(ms);
          exhaustedClock += ms;
        },
        save: (currentResults) => {
          exhaustedSaveSnapshots.push(currentResults.size);
        },
        log: () => {},
      },
    );

    const exhaustedResult = exhaustedResults.get(exhaustedCase.id);

    assert.equal(exhaustedCalls, 3);
    assert.deepEqual(exhaustedSleeps, [52000, 52000]);
    assert.deepEqual(exhaustedSaveSnapshots, [1]);
    assert.equal(exhaustedResult?.errorType, 'execution');
    assert.equal(isCompleted(exhaustedResult), false);
    console.log('PASS retries stop at the configured limit');
    console.log('PASS the final API error is persisted for a future resume');

    console.log('\nAll local benchmark self-tests passed.');
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

runSelfTest().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
