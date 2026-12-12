import assert from 'node:assert/strict';
import {
  mkdtempSync,
  readFileSync,
  rmSync,
} from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

import { retrievalCases } from './retrieval-cases';
import {
  evaluateResponse,
  isCompleted,
  isRateLimitError,
  loadResults,
  processPendingCases,
  parseArguments,
  saveResults,
  suggestedRetryDelay,
} from './evaluate-full-pipeline';

async function runSelfTest(): Promise<void> {
  const directory = mkdtempSync(join(tmpdir(), 'full-pipeline-test-'));
  const resultsPath = join(directory, 'full-pipeline-results.json');

  const positiveCase = retrievalCases.find(
    (testCase) => testCase.id === 'social-tabletop-beginner',
  );
  const negativeCase = retrievalCases.find(
    (testCase) => testCase.id === 'negative-rock-climbing',
  );

  assert.ok(positiveCase);
  assert.ok(negativeCase);

  try {
    console.log('========== RESPONSE CONTRACT AND RANKING ==========');

    const success = evaluateResponse(positiveCase, {
      status: 'success',
      events: [{ id: 6 }, { id: 3 }],
      appliedFilters: {},
    });

    assert.equal(success.responseStatus, 'success');
    assert.deepEqual(success.returnedEventIds, [6, 3]);
    assert.equal(success.ranking.relevantCount, 1);
    assert.equal(success.ranking.metrics.recallAt1, 1);
    assert.equal(success.ranking.metrics.reciprocalRank, 1);
    assert.equal(isCompleted(success), true);
    console.log('PASS successful responses preserve API ranking order');
    console.log('PASS positive-query ranking uses the final returned event IDs');

    const clarification = evaluateResponse(positiveCase, {
      status: 'clarification_required',
      conflicts: [{ field: 'date' }],
    });

    assert.equal(clarification.responseStatus, 'clarification_required');
    assert.deepEqual(clarification.returnedEventIds, []);
    assert.equal(clarification.ranking.metrics.recallAt1, 0);
    assert.equal(isCompleted(clarification), true);
    console.log('PASS clarification responses are completed evaluations with empty rankings');

    console.log('\n========== NEGATIVE-CONTROL SCORING ==========');

    const rejected = evaluateResponse(negativeCase, {
      status: 'clarification_required',
      conflicts: [],
    });

    assert.equal(rejected.negativeControl?.correctRejection, true);
    assert.equal(rejected.negativeControl?.falsePositive, false);
    assert.equal(rejected.negativeControl?.returnedEventCount, 0);
    console.log('PASS empty clarification response counts as a correct rejection');

    const falsePositive = evaluateResponse(negativeCase, {
      status: 'success',
      events: [{ id: 6 }],
      appliedFilters: {},
    });

    assert.equal(falsePositive.negativeControl?.correctRejection, false);
    assert.equal(falsePositive.negativeControl?.falsePositive, true);
    assert.equal(falsePositive.negativeControl?.returnedEventCount, 1);
    assert.equal(isCompleted(falsePositive), true);
    console.log('PASS irrelevant returned events count as a false positive');
    console.log('PASS false positives remain completed evaluations');

    console.log('\n========== HTTP 429 CLASSIFICATION ==========');

    const rateLimit = new Error('HTTP 429: retry in 20 s');
    assert.equal(isRateLimitError(rateLimit), true);
    assert.equal(suggestedRetryDelay(rateLimit), 20_000);

    assert.equal(
      suggestedRetryDelay(new Error('Please retry in 7.5 s')),
      7_500,
    );
    assert.equal(
      suggestedRetryDelay(new Error('{"retryDelay":"180s"}')),
      120_000,
    );
    assert.equal(isRateLimitError(new Error('ordinary internal error')), false);
    assert.equal(suggestedRetryDelay(new Error('ordinary internal error')), null);

    console.log('PASS HTTP 429 is recognized');
    console.log('PASS server retry delays are parsed');
    console.log('PASS retry delay is capped at 120 seconds');
    console.log('PASS ordinary errors are not classified as rate limits');

    console.log('\n========== INCREMENTAL PERSISTENCE AND RESUME ==========');

    const results = new Map<string, any>();
    results.set(success.testCase.id, success);
    results.set(falsePositive.testCase.id, falsePositive);
    const failedCase = retrievalCases.find(
      (testCase) => testCase.id === 'career-networking',
    );
    assert.ok(failedCase);

    results.set(failedCase.id, {
      testCase: failedCase,
      errorType: 'execution',
      errors: ['simulated network failure'],
      failedAt: new Date().toISOString(),
    });

    saveResults(resultsPath, results);

    const persisted = JSON.parse(readFileSync(resultsPath, 'utf8'));
    assert.equal(persisted.version, 1);
    assert.equal(persisted.results.length, 3);
    assert.equal(
      persisted.results.some(
        (result: { testCase: { id: string } }) =>
          result.testCase.id === 'career-networking',
      ),
      true,
    );
    assert.equal(persisted.endpoint, 'https://event-booking-backend-ecxz.onrender.com/events/natural-language-search');
    assert.equal(
      JSON.stringify(persisted).includes('response body secret'),
      false,
    );

    const loaded = loadResults(resultsPath);
    assert.equal(isCompleted(loaded.get(positiveCase.id)), true);
    assert.equal(isCompleted(loaded.get(negativeCase.id)), true);
    assert.equal(isCompleted(loaded.get(failedCase.id)), false);

    console.log('PASS result records persist incrementally');
    console.log('PASS successful and false-positive results are resume-complete');
    console.log('PASS execution failures remain eligible for retry');
    console.log('PASS persisted result file records the approved endpoint');

    console.log('\n========== ORCHESTRATION AND RATE-LIMIT SPACING ==========');

    let clock = 100_000;
    let calls = 0;
    const sleeps: number[] = [];
    const saveSnapshots: number[] = [];
    const orchestrationResults = new Map<string, any>();

    await processPendingCases(
      [positiveCase],
      orchestrationResults,
      15_000,
      2,
      {
        request: async () => {
          calls += 1;
          if (calls === 1) {
            throw new Error('HTTP 429: retry in 20 s');
          }

          return {
            status: 'success',
            events: [{ id: 6 }],
            appliedFilters: {},
          };
        },
        now: () => clock,
        sleep: async (ms) => {
          sleeps.push(ms);
          clock += ms;
        },
        save: (current) => saveSnapshots.push(current.size),
        log: () => {},
      },
    );

    assert.equal(calls, 2);
    assert.deepEqual(sleeps, [30_000]);
    assert.deepEqual(saveSnapshots, [1]);
    assert.equal(
      isCompleted(orchestrationResults.get(positiveCase.id)),
      true,
    );

    console.log('PASS 429 retry uses bounded exponential backoff');
    console.log('PASS retry delay is at least the configured minimum spacing');
    console.log('PASS successful retry is persisted');

    console.log('\n========== INCREMENTAL SAVES ==========');

    let persistenceClock = 200_000;
    const persistenceResults = new Map<string, any>();
    const persistenceSaves: number[] = [];

    await processPendingCases(
      [positiveCase, negativeCase],
      persistenceResults,
      15_000,
      0,
      {
        request: async (testCase) =>
          testCase.id === negativeCase.id
            ? { status: 'clarification_required', conflicts: [] }
            : {
                status: 'success',
                events: [{ id: 6 }],
                appliedFilters: {},
              },
        now: () => persistenceClock,
        sleep: async (ms) => {
          persistenceClock += ms;
        },
        save: (current) => persistenceSaves.push(current.size),
        log: () => {},
      },
    );

    assert.deepEqual(persistenceSaves, [1, 2]);
    assert.equal(persistenceResults.size, 2);
    console.log('PASS each case is saved immediately after completion');

    console.log('\n========== COMMAND-LINE ARGUMENT VALIDATION ==========');

    assert.equal(
      parseArguments([`--start-index=${retrievalCases.length - 1}`]).startIndex,
      retrievalCases.length - 1,
    );
    assert.throws(
      () => parseArguments([`--start-index=${retrievalCases.length}`]),
      /--start-index must be less than/,
    );
    assert.throws(
      () => parseArguments([`--start-index=${retrievalCases.length + 1}`]),
      /--start-index must be less than/,
    );

    console.log('PASS final valid benchmark index is accepted');
    console.log('PASS out-of-range benchmark indices are rejected');

    console.log('\nAll full-pipeline evaluator self-tests passed.');
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

runSelfTest().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
