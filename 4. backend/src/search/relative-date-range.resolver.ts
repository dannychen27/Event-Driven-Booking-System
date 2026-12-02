import { DateTime } from 'luxon';
import {
  RelativeDateRange,
  Weekday,
} from '../types/search/relative-date-range.types';

const TORONTO_TIMEZONE = 'America/Toronto';
const MAX_DATE_OFFSET_DAYS = 365;
const MAX_DATE_OFFSET_WEEKS = 52;
const MAX_DATE_OFFSET_MONTHS = 24;
const MAX_DATE_OFFSET_YEARS = 10;
const MAX_HOUR_OFFSET = 720;
const MAX_MINUTE_OFFSET = 1440;
const MAX_SECOND_OFFSET = 86400;

const WEEKDAY_NUMBERS: Record<Weekday, number> = {
  MONDAY: 1,
  TUESDAY: 2,
  WEDNESDAY: 3,
  THURSDAY: 4,
  FRIDAY: 5,
  SATURDAY: 6,
  SUNDAY: 7,
};

export type ResolvedDateRange = {
  startAfter: string;
  startBefore: string;
};

function validateOffset(value: number, unit: string, maximum: number): void {
  if (!Number.isInteger(value) || value < 1 || value > maximum) {
    throw new Error(
      `Date offset for ${unit} must be an integer between 1 and ${maximum}`,
    );
  }
}

function isBusinessDay(date: DateTime): boolean {
  return date.weekday >= 1 && date.weekday <= 5;
}

function addBusinessDays(
  date: DateTime,
  days: number,
  direction: 1 | -1,
): DateTime {
  let result = date;
  let remaining = days;

  while (remaining > 0) {
    result = result.plus({ days: direction });

    if (isBusinessDay(result)) {
      remaining -= 1;
    }
  }

  return result;
}

function getSundayOfWeek(date: DateTime): DateTime {
  return date.minus({ days: date.weekday % 7 });
}

function resolveWeekday(
  today: DateTime,
  weekday: Weekday,
  occurrence: 'THIS' | 'NEXT' | 'LAST',
): DateTime {
  const targetWeekday = WEEKDAY_NUMBERS[weekday];
  const difference = targetWeekday - today.weekday;

  switch (occurrence) {
    case 'THIS':
      return today.plus({ days: difference });

    case 'NEXT':
      return today.plus({
        days: (difference + 7) % 7 || 7,
      });

    case 'LAST':
      return today.minus({
        days: (7 - difference + 7) % 7 || 7,
      });
  }
}

function toUtcIso(date: DateTime): string {
  const iso = date.toUTC().toISO();

  if (!iso) {
    throw new Error('Unable to serialize resolved date boundary');
  }

  return iso;
}

export function resolveRelativeDateRange(
  relativeDate: RelativeDateRange,
  referenceDate: Date,
): ResolvedDateRange {
  if (Number.isNaN(referenceDate.getTime())) {
    throw new Error('Reference date must be valid');
  }

  const now = DateTime.fromJSDate(referenceDate, {
    zone: TORONTO_TIMEZONE,
  });
  const today = now.startOf('day');

  let start: DateTime;
  let end: DateTime;

  switch (relativeDate.kind) {
    case 'TODAY':
      start = today;
      end = start.plus({ days: 1 });
      break;

    case 'TOMORROW':
      start = today.plus({ days: 1 });
      end = start.plus({ days: 1 });
      break;

    case 'YESTERDAY':
      start = today.minus({ days: 1 });
      end = start.plus({ days: 1 });
      break;

    case 'THIS_WEEK':
      start = getSundayOfWeek(today);
      end = start.plus({ days: 7 });
      break;

    case 'THIS_MONTH':
      start = today.startOf('month');
      end = start.plus({ months: 1 });
      break;

    case 'NEXT_MONTH':
      start = today.plus({ months: 1 }).startOf('month');
      end = start.plus({ months: 1 });
      break;

    case 'LAST_MONTH':
      start = today.minus({ months: 1 }).startOf('month');
      end = start.plus({ months: 1 });
      break;

    case 'THIS_YEAR':
      start = today.startOf('year');
      end = start.plus({ years: 1 });
      break;

    case 'NEXT_YEAR':
      start = today.plus({ years: 1 }).startOf('year');
      end = start.plus({ years: 1 });
      break;

    case 'LAST_YEAR':
      start = today.minus({ years: 1 }).startOf('year');
      end = start.plus({ years: 1 });
      break;

    case 'THIS_DECADE':
    case 'NEXT_DECADE':
    case 'LAST_DECADE': {
      const currentDecade = Math.floor(today.year / 10) * 10;
      const offset =
        relativeDate.kind === 'NEXT_DECADE'
          ? 10
          : relativeDate.kind === 'LAST_DECADE'
            ? -10
            : 0;
      const startYear = currentDecade + offset;
      start = today.set({ year: startYear }).startOf('year');
      end = start.plus({ years: 10 });
      break;
    }

    case 'THIS_CENTURY':
    case 'NEXT_CENTURY':
    case 'LAST_CENTURY': {
      const currentCentury = Math.floor((today.year - 1) / 100) * 100 + 1;
      const offset =
        relativeDate.kind === 'NEXT_CENTURY'
          ? 100
          : relativeDate.kind === 'LAST_CENTURY'
            ? -100
            : 0;
      const startYear = currentCentury + offset;
      start = today.set({ year: startYear }).startOf('year');
      end = start.plus({ years: 100 });
      break;
    }

    case 'NEXT_WEEK':
      start = getSundayOfWeek(today).plus({ days: 7 });
      end = start.plus({ days: 7 });
      break;

    case 'LAST_WEEK':
      start = getSundayOfWeek(today).minus({ days: 7 });
      end = start.plus({ days: 7 });
      break;

    case 'DAYS_FROM_NOW':
      validateOffset(relativeDate.days, 'days', MAX_DATE_OFFSET_DAYS);
      start = today.plus({ days: relativeDate.days });
      end = start.plus({ days: 1 });
      break;

    case 'DAYS_AGO':
      validateOffset(relativeDate.days, 'days', MAX_DATE_OFFSET_DAYS);
      start = today.minus({ days: relativeDate.days });
      end = start.plus({ days: 1 });
      break;

    case 'WEEKS_FROM_NOW':
      validateOffset(relativeDate.weeks, 'weeks', MAX_DATE_OFFSET_WEEKS);
      start = today.plus({ weeks: relativeDate.weeks });
      end = start.plus({ days: 1 });
      break;

    case 'WEEKS_AGO':
      validateOffset(relativeDate.weeks, 'weeks', MAX_DATE_OFFSET_WEEKS);
      start = today.minus({ weeks: relativeDate.weeks });
      end = start.plus({ days: 1 });
      break;

    case 'MONTHS_FROM_NOW':
      validateOffset(relativeDate.months, 'months', MAX_DATE_OFFSET_MONTHS);
      start = today.plus({ months: relativeDate.months });
      end = start.plus({ days: 1 });
      break;

    case 'MONTHS_AGO':
      validateOffset(relativeDate.months, 'months', MAX_DATE_OFFSET_MONTHS);
      start = today.minus({ months: relativeDate.months });
      end = start.plus({ days: 1 });
      break;

    case 'YEARS_FROM_NOW':
      validateOffset(relativeDate.years, 'years', MAX_DATE_OFFSET_YEARS);
      start = today.plus({ years: relativeDate.years });
      end = start.plus({ days: 1 });
      break;

    case 'YEARS_AGO':
      validateOffset(relativeDate.years, 'years', MAX_DATE_OFFSET_YEARS);
      start = today.minus({ years: relativeDate.years });
      end = start.plus({ days: 1 });
      break;

    case 'THIS_HOUR':
      start = now.startOf('hour');
      end = start.plus({ hours: 1 });
      break;

    case 'NEXT_HOUR':
      start = now.startOf('hour').plus({ hours: 1 });
      end = start.plus({ hours: 1 });
      break;

    case 'LAST_HOUR':
      start = now.startOf('hour').minus({ hours: 1 });
      end = start.plus({ hours: 1 });
      break;

    case 'RIGHT_NOW':
      start = now.startOf('minute');
      end = start.plus({ minutes: 1 });
      break;

    case 'HOURS_FROM_NOW': {
      validateOffset(relativeDate.hours, 'hours', MAX_HOUR_OFFSET);
      const target = now.plus({ hours: relativeDate.hours });
      start = target.startOf('hour');
      end = start.plus({ hours: 1 });
      break;
    }

    case 'HOURS_AGO': {
      validateOffset(relativeDate.hours, 'hours', MAX_HOUR_OFFSET);
      const target = now.minus({ hours: relativeDate.hours });
      start = target.startOf('hour');
      end = start.plus({ hours: 1 });
      break;
    }

    case 'MINUTES_FROM_NOW': {
      validateOffset(relativeDate.minutes, 'minutes', MAX_MINUTE_OFFSET);
      const target = now.plus({ minutes: relativeDate.minutes });
      start = target.startOf('minute');
      end = start.plus({ minutes: 1 });
      break;
    }

    case 'MINUTES_AGO': {
      validateOffset(relativeDate.minutes, 'minutes', MAX_MINUTE_OFFSET);
      const target = now.minus({ minutes: relativeDate.minutes });
      start = target.startOf('minute');
      end = start.plus({ minutes: 1 });
      break;
    }

    case 'SECONDS_FROM_NOW': {
      validateOffset(relativeDate.seconds, 'seconds', MAX_SECOND_OFFSET);
      const target = now.plus({ seconds: relativeDate.seconds });
      start = target.startOf('second');
      end = start.plus({ seconds: 1 });
      break;
    }

    case 'SECONDS_AGO': {
      validateOffset(relativeDate.seconds, 'seconds', MAX_SECOND_OFFSET);
      const target = now.minus({ seconds: relativeDate.seconds });
      start = target.startOf('second');
      end = start.plus({ seconds: 1 });
      break;
    }

    case 'WEEKEND':
    case 'THIS_WEEKEND': {
      const monday = today.minus({ days: today.weekday - 1 });
      start = monday.plus({ days: 5 });
      end = start.plus({ days: 2 });
      break;
    }

    case 'NEXT_WEEKEND': {
      const monday = today.minus({ days: today.weekday - 1 });
      start = monday.plus({ days: 12 });
      end = start.plus({ days: 2 });
      break;
    }

    case 'WEEKDAY':
      start = resolveWeekday(
        today,
        relativeDate.weekday,
        relativeDate.occurrence,
      );
      end = start.plus({ days: 1 });
      break;

    case 'NEXT_BUSINESS_DAY':
      start = addBusinessDays(today, 1, 1);
      end = start.plus({ days: 1 });
      break;

    case 'PREVIOUS_BUSINESS_DAY':
      start = addBusinessDays(today, 1, -1);
      end = start.plus({ days: 1 });
      break;

    case 'BUSINESS_DAYS_FROM_NOW':
      validateOffset(relativeDate.days, 'business days', MAX_DATE_OFFSET_DAYS);
      start = addBusinessDays(today, relativeDate.days, 1);
      end = start.plus({ days: 1 });
      break;

    case 'BUSINESS_DAYS_AGO':
      validateOffset(relativeDate.days, 'business days', MAX_DATE_OFFSET_DAYS);
      start = addBusinessDays(today, relativeDate.days, -1);
      end = start.plus({ days: 1 });
      break;

    default: {
      throw new Error('Unsupported relative date range.');
    }
  }

  return {
    startAfter: toUtcIso(start),
    startBefore: toUtcIso(end),
  };
}
