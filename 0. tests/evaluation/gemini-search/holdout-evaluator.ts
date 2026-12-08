import { evaluatePlan } from './evaluate-plan';
import { BenchmarkCase, BenchmarkCategory } from './benchmark-types';
import { HoldoutCase, HoldoutResult } from './holdout-types';

const CATEGORY_MAP: Record<HoldoutCase['category'], BenchmarkCategory> = {
  'temporal-paraphrase': 'relative-date',
  ambiguous: 'semantic-intent',
  'combined-constraints': 'combined-constraints',
  contradictory: 'combined-constraints',
  'semantic-intent': 'semantic-intent',
  'out-of-scope': 'semantic-intent',
};

export function evaluateHoldoutPlan(
  testCase: HoldoutCase,
  actual: NonNullable<HoldoutResult['actual']>,
): HoldoutResult {
  if (testCase.scoring === 'manual') {
    return {
      testCase,
      actual,
      schemaValid: true,
      structuralCorrect: null,
      temporalCorrect: null,
      resolutionCorrect: null,
      errors: [],
    };
  }

  const benchmarkCase: BenchmarkCase = {
    id: testCase.id,
    description: testCase.id,
    category: CATEGORY_MAP[testCase.category],
    query: testCase.query,
    referenceDate: testCase.referenceDate,
    expected: testCase.expected,
    expectedResolvedRange: testCase.expectedResolvedRange,
    reviewIntent: true,
  };

  const result = evaluatePlan(benchmarkCase, actual);

  return {
    testCase,
    actual,
    schemaValid: result.schemaValid,
    structuralCorrect: result.structuralCorrect,
    temporalCorrect: result.temporalCorrect,
    resolutionCorrect: result.resolutionCorrect,
    errors: result.errors,
  };
}
