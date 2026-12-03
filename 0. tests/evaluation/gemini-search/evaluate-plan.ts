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


function getActualResolvedRange(
  testCase: BenchmarkCase,
  actual: NaturalLanguageSearchPlan,
): { startAfter: string; startBefore: string } | null {
  if (
    actual.relativeDate &&
    (actual.startAfter !== undefined || actual.startBefore !== undefined)
  ) {
    return null;
  }

  if (actual.relativeDate) {
    try {
      return resolveRelativeDateRange(
        actual.relativeDate,
        new Date(testCase.referenceDate),
      );
    } catch {
      return null;
    }
  }

  if (
    typeof actual.startAfter === 'string' &&
    typeof actual.startBefore === 'string'
  ) {
    return {
      startAfter: actual.startAfter,
      startBefore: actual.startBefore,
    };
  }

  return null;
}

function dateRangesMatch(
  actual: { startAfter: string; startBefore: string } | null,
  expected: { startAfter: string; startBefore: string },
): boolean {
  if (!actual) return false;

  const actualStart = Date.parse(actual.startAfter);
  const actualEnd = Date.parse(actual.startBefore);
  const expectedStart = Date.parse(expected.startAfter);
  const expectedEnd = Date.parse(expected.startBefore);

  return (
    Number.isFinite(actualStart) &&
    Number.isFinite(actualEnd) &&
    actualStart === expectedStart &&
    actualEnd === expectedEnd
  );
}

function resolutionMatches(
  testCase: BenchmarkCase,
  actual: NaturalLanguageSearchPlan,
): boolean | null {
  const expected = testCase.expectedResolvedRange;

  if (!expected) return null;

  return dateRangesMatch(
    getActualResolvedRange(testCase, actual),
    expected,
  );
}

function structuralFieldsMatch(
  testCase: BenchmarkCase,
  actual: NaturalLanguageSearchPlan,
  fields: readonly (keyof NaturalLanguageSearchPlan)[],
): boolean {
  const expected = testCase.expected;
  const hasExpectedDate =
    expected.relativeDate !== undefined ||
    expected.startAfter !== undefined ||
    expected.startBefore !== undefined;

  if (!hasExpectedDate || !testCase.expectedResolvedRange) {
    return fieldsMatch(actual, expected, fields);
  }

  const nonDateFields = fields.filter(
    (field) =>
      field !== 'relativeDate' &&
      field !== 'startAfter' &&
      field !== 'startBefore',
  );

  return (
    fieldsMatch(actual, expected, nonDateFields) &&
    dateRangesMatch(
      getActualResolvedRange(testCase, actual),
      testCase.expectedResolvedRange,
    )
  );
}

function temporalFieldsMatch(
  testCase: BenchmarkCase,
  actual: NaturalLanguageSearchPlan,
): boolean {
  const expected = testCase.expected;
  const hasExpectedDate =
    expected.relativeDate !== undefined ||
    expected.startAfter !== undefined ||
    expected.startBefore !== undefined;

  if (!hasExpectedDate || !testCase.expectedResolvedRange) {
    return fieldsMatch(actual, expected, TEMPORAL_FIELDS);
  }

  const nonDateTemporalFields = TEMPORAL_FIELDS.filter(
    (field) =>
      field !== 'relativeDate' &&
      field !== 'startAfter' &&
      field !== 'startBefore',
  );

  return (
    fieldsMatch(actual, expected, nonDateTemporalFields) &&
    dateRangesMatch(
      getActualResolvedRange(testCase, actual),
      testCase.expectedResolvedRange,
    )
  );
}

export function evaluatePlan(
  testCase: BenchmarkCase,
  actual: NaturalLanguageSearchPlan,
): BenchmarkResult {
  const expectedFields = Object.keys(testCase.expected);

  const structuralFields = ALL_PLAN_FIELDS.filter(
    (field) => !(testCase.reviewIntent && field === 'intent'),
  );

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
        ? structuralFieldsMatch(testCase, actual, structuralFields)
        : null,
    temporalCorrect:
      hasExpectedTemporalFields
        ? temporalFieldsMatch(testCase, actual)
        : null,
    resolutionCorrect: resolutionMatches(testCase, actual),
    errors: [],
  };
}
