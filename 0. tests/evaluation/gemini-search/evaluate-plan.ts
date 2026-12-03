import { isDeepStrictEqual } from 'node:util';
import { NaturalLanguageSearchPlan } from '../../../4. backend/src/types/search/natural-language-search.types';
import { BenchmarkCase, BenchmarkResult } from './benchmark-types';
import { resolveRelativeDateRange } from '../../../4. backend/src/search/relative-date-range.resolver';

const ALL_PLAN_FIELDS = [
  'intent',
  'startAfter',
  'startBefore',
  'relativeDate',
  'timeOfDay',
  'timeRange',
  'includePastEvents',
  'includeFutureEvents',
] as const satisfies readonly (keyof NaturalLanguageSearchPlan)[];

const TEMPORAL_FIELDS = [
  'relativeDate',
  'startAfter',
  'startBefore',
  'timeOfDay',
  'timeRange',
] as const satisfies readonly (keyof NaturalLanguageSearchPlan)[];

function normalizeField(field: string, value: unknown): unknown {
  if (
    (field === 'startAfter' || field === 'startBefore') &&
    typeof value === 'string'
  ) {
    const timestamp = Date.parse(value);
    return Number.isNaN(timestamp) ? value : timestamp;
  }

  if (field === 'timeOfDay' && Array.isArray(value)) {
    return [...value].sort();
  }

  return normalize(value);
}

function normalize(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(normalize);
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, item]) => [key, normalize(item)]),
    );
  }

  return value;
}

function fieldsMatch(
  actual: NaturalLanguageSearchPlan,
  expected: Partial<NaturalLanguageSearchPlan>,
  fields: readonly (keyof NaturalLanguageSearchPlan)[],
): boolean {
  return fields.every((field) =>
    isDeepStrictEqual(
      normalizeField(field, actual[field]),
      normalizeField(field, expected[field]),
    ),
  );
}


function resolutionMatches(
  testCase: BenchmarkCase,
  actual: NaturalLanguageSearchPlan,
): boolean | null {
  const expected = testCase.expectedResolvedRange;

  if (!expected) return null;
  if (!actual.relativeDate) return false;

  try {
    const resolved = resolveRelativeDateRange(
      actual.relativeDate,
      new Date(testCase.referenceDate),
    );

    return (
      Date.parse(resolved.startAfter) === Date.parse(expected.startAfter) &&
      Date.parse(resolved.startBefore) === Date.parse(expected.startBefore)
    );
  } catch {
    return false;
  }
}

export function evaluatePlan(
  testCase: BenchmarkCase,
  actual: NaturalLanguageSearchPlan,
): BenchmarkResult {
  const expectedFields = Object.keys(testCase.expected);

  const structuralFields = ALL_PLAN_FIELDS.filter(
    (field) => !(testCase.reviewIntent && field === 'intent'),
  );

  const temporalFields = TEMPORAL_FIELDS;

  const hasExpectedTemporalFields = expectedFields.some((field) =>
    TEMPORAL_FIELDS.includes(
      field as (typeof TEMPORAL_FIELDS)[number],
    ),
  );

  return {
    testCase,
    actual,
    schemaValid: true,
    structuralCorrect:
      expectedFields.length > 0
        ? fieldsMatch(actual, testCase.expected, structuralFields)
        : null,
    temporalCorrect:
      hasExpectedTemporalFields
        ? fieldsMatch(actual, testCase.expected, temporalFields)
        : null,
    resolutionCorrect: resolutionMatches(testCase, actual),
    errors: [],
  };
}
