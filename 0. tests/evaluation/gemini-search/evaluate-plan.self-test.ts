import assert from 'node:assert/strict';
import { NaturalLanguageSearchPlan } from '../../../4. backend/src/types/search/natural-language-search.types';
import { benchmarkCases } from './benchmark-cases';
import { evaluatePlan } from './evaluate-plan';

function getCase(id: string) {
  const testCase = benchmarkCases.find((candidate) => candidate.id === id);

  assert.ok(testCase, `Missing benchmark case: ${id}`);
  return testCase;
}

function expectedPlan(id: string): NaturalLanguageSearchPlan {
  return {
    ...getCase(id).expected,
  } as NaturalLanguageSearchPlan;
}

function runSelfTest(): void {
  console.log('========== BASELINE SCORING ==========');

  const relativeCase = getCase('relative-01');
  const correctRelativePlan = expectedPlan('relative-01');

  const correctRelativeResult = evaluatePlan(
    relativeCase,
    correctRelativePlan,
  );

  assert.equal(correctRelativeResult.schemaValid, true);
  assert.equal(correctRelativeResult.structuralCorrect, true);
  assert.equal(correctRelativeResult.temporalCorrect, true);
  assert.equal(correctRelativeResult.resolutionCorrect, true);
  console.log('PASS an exact relative-date plan and its resolved boundaries score correctly');

  const mixedDateRepresentations = evaluatePlan(
    relativeCase,
    {
      ...correctRelativePlan,
      startAfter: '2026-12-10T00:00:00-05:00',
      startBefore: '2026-12-11T00:00:00-05:00',
    },
  );

  assert.equal(mixedDateRepresentations.structuralCorrect, false);
  assert.equal(mixedDateRepresentations.temporalCorrect, false);
  assert.equal(mixedDateRepresentations.resolutionCorrect, false);
  console.log('PASS mixed relative and explicit date representations fail scoring');

  const thisMonthCase = getCase('relative-07');
  const explicitMonthPlan: NaturalLanguageSearchPlan = {
    startAfter: '2026-12-01T00:00:00-05:00',
    startBefore: '2027-01-01T00:00:00-05:00',
  };

  const explicitMonthResult = evaluatePlan(
    thisMonthCase,
    explicitMonthPlan,
  );

  assert.equal(explicitMonthResult.structuralCorrect, true);
  assert.equal(explicitMonthResult.temporalCorrect, true);
  assert.equal(explicitMonthResult.resolutionCorrect, true);
  console.log('PASS equivalent explicit month boundaries pass all correctness scores');

  const nextMonthCase = getCase('combined-07');
  const explicitNextMonthPlan: NaturalLanguageSearchPlan = {
    intent: 'science talks',
    startAfter: '2027-01-01T00:00:00-05:00',
    startBefore: '2027-02-01T00:00:00-05:00',
    timeOfDay: ['MORNING', 'AFTERNOON'],
  };

  const explicitNextMonthResult = evaluatePlan(
    nextMonthCase,
    explicitNextMonthPlan,
  );

  assert.equal(explicitNextMonthResult.structuralCorrect, true);
  assert.equal(explicitNextMonthResult.temporalCorrect, true);
  assert.equal(explicitNextMonthResult.resolutionCorrect, true);
  console.log('PASS equivalent next-month boundaries preserve other temporal constraints');

  const incorrectExpectedRange = evaluatePlan(
    {
      ...relativeCase,
      expectedResolvedRange: {
        startAfter: '2026-12-04T05:00:00.000Z',
        startBefore: '2026-12-05T05:00:00.000Z',
      },
    },
    correctRelativePlan,
  );

  assert.equal(incorrectExpectedRange.temporalCorrect, false);
  assert.equal(incorrectExpectedRange.resolutionCorrect, false);
  assert.equal(incorrectExpectedRange.structuralCorrect, false);
  console.log('PASS incorrect expected boundaries fail semantic temporal and structural scoring');

  const missingRelativeExpression = evaluatePlan(
    relativeCase,
    {},
  );

  assert.equal(missingRelativeExpression.resolutionCorrect, false);
  console.log('PASS a missing relative-date expression fails resolution scoring');

  console.log('\\n========== ALL EXPECTED DATE BOUNDARIES ==========');

  const casesWithResolvedRanges = benchmarkCases.filter(
    (testCase) => testCase.expectedResolvedRange !== undefined,
  );

  assert.equal(
    casesWithResolvedRanges.length,
    25,
    'Expected exactly 25 cases with independently specified date boundaries',
  );

  for (const testCase of casesWithResolvedRanges) {
    const result = evaluatePlan(
      testCase,
      expectedPlan(testCase.id),
    );

    assert.equal(
      result.resolutionCorrect,
      true,
      `${testCase.id} (${testCase.description}) should resolve to its expected boundaries`,
    );
  }

  console.log(
    `PASS all ${casesWithResolvedRanges.length} expected date ranges match the current resolver`,
  );

  console.log('\\n========== UNEXPECTED FIELDS ==========');

  const extraTimeConstraint = evaluatePlan(relativeCase, {
    ...correctRelativePlan,
    timeOfDay: ['EVENING'],
  });

  assert.equal(extraTimeConstraint.structuralCorrect, false);
  assert.equal(extraTimeConstraint.temporalCorrect, false);
  console.log('PASS unexpected time constraints fail both scores');

  const extraPastEventsFlag = evaluatePlan(relativeCase, {
    ...correctRelativePlan,
    includePastEvents: true,
  });

  assert.equal(extraPastEventsFlag.structuralCorrect, false);
  assert.equal(extraPastEventsFlag.temporalCorrect, true);
  console.log('PASS unexpected non-temporal fields fail structural scoring');

  console.log('\\n========== MISSING AND INCORRECT FIELDS ==========');

  const missingRelativeDate = evaluatePlan(relativeCase, {});

  assert.equal(missingRelativeDate.structuralCorrect, false);
  assert.equal(missingRelativeDate.temporalCorrect, false);
  console.log('PASS missing expected relative-date fields fail');

  const incorrectRelativeDate = evaluatePlan(relativeCase, {
    relativeDate: { kind: 'TOMORROW' },
  });

  assert.equal(incorrectRelativeDate.structuralCorrect, false);
  assert.equal(incorrectRelativeDate.temporalCorrect, false);
  console.log('PASS incorrect relative-date values fail');

  console.log('\\n========== INTENT SCORING ==========');

  const unexpectedIntent = evaluatePlan(relativeCase, {
    ...correctRelativePlan,
    intent: 'Find technology events',
  });

  assert.equal(unexpectedIntent.structuralCorrect, false);
  assert.equal(unexpectedIntent.temporalCorrect, true);
  console.log('PASS unexpected intent fails structural scoring when not reviewed');

  const combinedCase = getCase('combined-01');
  const combinedPlan = expectedPlan('combined-01');

  const reviewedIntent = evaluatePlan(combinedCase, {
    ...combinedPlan,
    intent: 'Find interesting local events',
  });

  assert.equal(reviewedIntent.structuralCorrect, true);
  assert.equal(reviewedIntent.temporalCorrect, true);
  console.log('PASS manually reviewed intent is excluded from automatic scoring');

  const reviewedIntentWithExtraConstraint = evaluatePlan(combinedCase, {
    ...combinedPlan,
    intent: 'Find interesting local events',
    includePastEvents: true,
  });

  assert.equal(reviewedIntentWithExtraConstraint.structuralCorrect, false);
  assert.equal(reviewedIntentWithExtraConstraint.temporalCorrect, true);
  console.log('PASS reviewed intent does not hide unrelated structural errors');

  const semanticCase = getCase('semantic-01');
  const semanticResult = evaluatePlan(semanticCase, {
    intent: 'Find networking events',
  });

  assert.equal(semanticResult.structuralCorrect, null);
  assert.equal(semanticResult.temporalCorrect, null);
  assert.equal(semanticResult.resolutionCorrect, null);
  console.log('PASS semantic-only cases remain unscored automatically');

  console.log('\\n========== NORMALIZATION ==========');

  const timeCase = getCase('time-06');
  const expectedTimePlan = expectedPlan('time-06');

  assert.ok(
    expectedTimePlan.timeOfDay && expectedTimePlan.timeOfDay.length > 1,
    'time-06 must contain multiple time-of-day values',
  );

  const reorderedTimePlan = {
    ...expectedTimePlan,
    timeOfDay: [...expectedTimePlan.timeOfDay].reverse(),
  };

  const reorderedTimeResult = evaluatePlan(
    timeCase,
    reorderedTimePlan,
  );

  assert.equal(reorderedTimeResult.structuralCorrect, true);
  assert.equal(reorderedTimeResult.temporalCorrect, true);
  console.log('PASS time-of-day array ordering does not affect scoring');

  const absoluteCase = getCase('absolute-01');
  const absolutePlan = expectedPlan('absolute-01');

  assert.ok(absolutePlan.startAfter);
  assert.ok(absolutePlan.startBefore);

  const equivalentTimestampPlan = {
    ...absolutePlan,
    startAfter: new Date(Date.parse(absolutePlan.startAfter)).toISOString(),
    startBefore: new Date(Date.parse(absolutePlan.startBefore)).toISOString(),
  };

  const equivalentTimestampResult = evaluatePlan(
    absoluteCase,
    equivalentTimestampPlan,
  );

  assert.equal(equivalentTimestampResult.structuralCorrect, true);
  assert.equal(equivalentTimestampResult.temporalCorrect, true);
  console.log('PASS equivalent ISO timestamps score correctly');

  console.log('\\nAll evaluator self-tests passed.');
}

runSelfTest();
