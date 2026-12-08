import {
  SearchFilters,
  NaturalLanguageSearchPlan,
} from '../types/search/natural-language-search.types';
import {
  RelativeDateRange,
  Weekday,
} from '../types/search/relative-date-range.types';
import {
  MAX_EVENT_SEARCH_KEYWORD_LENGTH,
  ALLOWED_NATURAL_LANGUAGE_FIELDS,
  MAX_NATURAL_LANGUAGE_INTENT_LENGTH,
  ALLOWED_FIELDS,
} from '../constants/search.constants';
import {
  validateInputFields,
  validateOptionalString,
  validateDateRange,
  buildDateRangeFilters,
  validateOptionalBoolean,
  validateOptionalTimeOfDay,
  validateOptionalTimeRange,
} from '../helpers/search/natural-language-search.helpers';

export function validateSearchFilters(input: unknown): SearchFilters {
  const inputFields = validateInputFields({
    input,
    objectErrorMessage: 'Search filters must be an object',
    allowedFields: ALLOWED_FIELDS,
    unsupportedFieldErrorPrefix: 'Unsupported search filter: ',
  });

  const {
    keyword,
    startAfter,
    startBefore,
    timeOfDay,
    timeRange,
    includePastEvents,
    includeFutureEvents,
  } = inputFields;
  const validatedKeyword = validateOptionalString({
    value: keyword,
    fieldName: 'keyword',
    maxLength: MAX_EVENT_SEARCH_KEYWORD_LENGTH,
  });
  const validatedIncludePastEvents = validateOptionalBoolean({
    value: includePastEvents,
    fieldName: 'includePastEvents',
  });
  const validatedIncludeFutureEvents = validateOptionalBoolean({
    value: includeFutureEvents,
    fieldName: 'includeFutureEvents',
  });

  const validatedTimeOfDay = validateOptionalTimeOfDay({
    value: timeOfDay,
  });
  const validatedTimeRange = validateOptionalTimeRange({
    value: timeRange,
  });

  validateDateRange({ startAfter, startBefore });

  return {
    ...(validatedKeyword !== undefined ? { keyword: validatedKeyword } : {}),
    ...buildDateRangeFilters({ startAfter, startBefore }),
    ...(validatedIncludePastEvents !== undefined
      ? { includePastEvents: validatedIncludePastEvents }
      : {}),
    ...(validatedIncludeFutureEvents !== undefined
      ? { includeFutureEvents: validatedIncludeFutureEvents }
      : {}),
    ...(validatedTimeOfDay !== undefined
      ? { timeOfDay: validatedTimeOfDay }
      : {}),
    ...(validatedTimeRange !== undefined
      ? { timeRange: validatedTimeRange }
      : {}),
  };
}

const VALID_WEEKDAYS = new Set<Weekday>([
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
]);

const VALID_OCCURRENCES = new Set(['THIS', 'NEXT', 'LAST']);

function validateExactKeys(
  input: Record<string, unknown>,
  expectedKeys: string[],
): void {
  const actualKeys = Object.keys(input);

  if (
    actualKeys.length !== expectedKeys.length ||
    actualKeys.some((key) => !expectedKeys.includes(key))
  ) {
    throw new Error('Invalid fields in relative date range');
  }
}

function validateRelativeDateRange(input: unknown): RelativeDateRange {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw new Error('relativeDate must be an object');
  }

  const value = input as Record<string, unknown>;

  if (typeof value.kind !== 'string') {
    throw new Error('relativeDate.kind must be a string');
  }

  switch (value.kind) {
    case 'TODAY':
    case 'TOMORROW':
    case 'YESTERDAY':
    case 'THIS_WEEK':
    case 'NEXT_WEEK':
    case 'LAST_WEEK':
    case 'THIS_WEEKEND':
    case 'NEXT_WEEKEND':
    case 'WEEKEND':
    case 'THIS_MONTH':
    case 'NEXT_MONTH':
    case 'LAST_MONTH':
    case 'THIS_YEAR':
    case 'NEXT_YEAR':
    case 'LAST_YEAR':
    case 'THIS_DECADE':
    case 'NEXT_DECADE':
    case 'LAST_DECADE':
    case 'THIS_CENTURY':
    case 'NEXT_CENTURY':
    case 'LAST_CENTURY':
    case 'THIS_HOUR':
    case 'NEXT_HOUR':
    case 'LAST_HOUR':
    case 'RIGHT_NOW':
    case 'NEXT_BUSINESS_DAY':
    case 'PREVIOUS_BUSINESS_DAY':
      validateExactKeys(value, ['kind']);
      return { kind: value.kind } as RelativeDateRange;

    case 'DAYS_FROM_NOW':
    case 'DAYS_AGO':
    case 'BUSINESS_DAYS_FROM_NOW':
    case 'BUSINESS_DAYS_AGO': {
      validateExactKeys(value, ['kind', 'days']);
      if (
        typeof value.days !== 'number' ||
        !Number.isInteger(value.days) ||
        value.days < 1 ||
        value.days > 365
      ) {
        throw new Error(
          'relativeDate.days must be an integer between 1 and 365',
        );
      }
      return { kind: value.kind, days: value.days };
    }

    case 'WEEKS_FROM_NOW':
    case 'WEEKS_AGO': {
      validateExactKeys(value, ['kind', 'weeks']);
      if (
        typeof value.weeks !== 'number' ||
        !Number.isInteger(value.weeks) ||
        value.weeks < 1 ||
        value.weeks > 52
      ) {
        throw new Error(
          'relativeDate.weeks must be an integer between 1 and 52',
        );
      }
      return { kind: value.kind, weeks: value.weeks };
    }

    case 'MONTHS_FROM_NOW':
    case 'MONTHS_AGO': {
      validateExactKeys(value, ['kind', 'months']);
      if (
        typeof value.months !== 'number' ||
        !Number.isInteger(value.months) ||
        value.months < 1 ||
        value.months > 24
      ) {
        throw new Error(
          'relativeDate.months must be an integer between 1 and 24',
        );
      }
      return { kind: value.kind, months: value.months };
    }

    case 'YEARS_FROM_NOW':
    case 'YEARS_AGO': {
      validateExactKeys(value, ['kind', 'years']);
      if (
        typeof value.years !== 'number' ||
        !Number.isInteger(value.years) ||
        value.years < 1 ||
        value.years > 10
      ) {
        throw new Error(
          'relativeDate.years must be an integer between 1 and 10',
        );
      }
      return { kind: value.kind, years: value.years };
    }

    case 'HOURS_FROM_NOW':
    case 'HOURS_AGO': {
      validateExactKeys(value, ['kind', 'hours']);
      if (
        typeof value.hours !== 'number' ||
        !Number.isInteger(value.hours) ||
        value.hours < 1 ||
        value.hours > 720
      ) {
        throw new Error(
          'relativeDate.hours must be an integer between 1 and 720',
        );
      }
      return { kind: value.kind, hours: value.hours };
    }

    case 'MINUTES_FROM_NOW':
    case 'MINUTES_AGO': {
      validateExactKeys(value, ['kind', 'minutes']);
      if (
        typeof value.minutes !== 'number' ||
        !Number.isInteger(value.minutes) ||
        value.minutes < 1 ||
        value.minutes > 1440
      ) {
        throw new Error(
          'relativeDate.minutes must be an integer between 1 and 1440',
        );
      }
      return { kind: value.kind, minutes: value.minutes };
    }

    case 'SECONDS_FROM_NOW':
    case 'SECONDS_AGO': {
      validateExactKeys(value, ['kind', 'seconds']);
      if (
        typeof value.seconds !== 'number' ||
        !Number.isInteger(value.seconds) ||
        value.seconds < 1 ||
        value.seconds > 86400
      ) {
        throw new Error(
          'relativeDate.seconds must be an integer between 1 and 86400',
        );
      }
      return { kind: value.kind, seconds: value.seconds };
    }

    case 'WEEKDAY':
      validateExactKeys(value, ['kind', 'weekday', 'occurrence']);

      if (
        typeof value.weekday !== 'string' ||
        !VALID_WEEKDAYS.has(value.weekday as Weekday)
      ) {
        throw new Error('relativeDate.weekday is invalid');
      }

      if (
        typeof value.occurrence !== 'string' ||
        !VALID_OCCURRENCES.has(value.occurrence)
      ) {
        throw new Error('relativeDate.occurrence is invalid');
      }

      return {
        kind: 'WEEKDAY',
        weekday: value.weekday as Weekday,
        occurrence: value.occurrence as 'THIS' | 'NEXT' | 'LAST',
      };

    default:
      throw new Error(`Unsupported relative date kind: ${value.kind}`);
  }
}

export function validateNaturalLanguageSearchPlan(
  input: unknown,
): NaturalLanguageSearchPlan {
  const inputFields = validateInputFields({
    input,
    objectErrorMessage: 'Natural-language search plan must be an object',
    allowedFields: ALLOWED_NATURAL_LANGUAGE_FIELDS,
    unsupportedFieldErrorPrefix: 'Unsupported natural-language search field: ',
  });

  const {
    intent,
    startAfter,
    startBefore,
    relativeDate,
    timeOfDay,
    timeRange,
    includePastEvents,
    includeFutureEvents,
  } = inputFields;
  const validatedIntent = validateOptionalString({
    value: intent,
    fieldName: 'intent',
    maxLength: MAX_NATURAL_LANGUAGE_INTENT_LENGTH,
  });
  const validatedIncludePastEvents = validateOptionalBoolean({
    value: includePastEvents,
    fieldName: 'includePastEvents',
  });
  const validatedIncludeFutureEvents = validateOptionalBoolean({
    value: includeFutureEvents,
    fieldName: 'includeFutureEvents',
  });

  const validatedTimeOfDay = validateOptionalTimeOfDay({
    value: timeOfDay,
  });
  const validatedTimeRange = validateOptionalTimeRange({
    value: timeRange,
  });

  validateDateRange({ startAfter, startBefore });

  if (
    relativeDate !== undefined &&
    (startAfter !== undefined || startBefore !== undefined)
  ) {
    throw new Error(
      'Cannot combine relativeDate with absolute date boundaries',
    );
  }

  const validatedRelativeDate =
    relativeDate !== undefined
      ? validateRelativeDateRange(relativeDate)
      : undefined;

  return {
    ...(validatedIntent !== undefined ? { intent: validatedIntent } : {}),
    ...buildDateRangeFilters({ startAfter, startBefore }),
    ...(validatedRelativeDate !== undefined
      ? { relativeDate: validatedRelativeDate }
      : {}),
    ...(validatedIncludePastEvents !== undefined
      ? { includePastEvents: validatedIncludePastEvents }
      : {}),
    ...(validatedIncludeFutureEvents !== undefined
      ? { includeFutureEvents: validatedIncludeFutureEvents }
      : {}),
    ...(validatedTimeOfDay !== undefined
      ? { timeOfDay: validatedTimeOfDay }
      : {}),
    ...(validatedTimeRange !== undefined
      ? { timeRange: validatedTimeRange }
      : {}),
  };
}
