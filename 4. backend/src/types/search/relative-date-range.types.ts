export type Weekday =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY';

export type RelativeDateRange =
  | { kind: 'TODAY' }
  | { kind: 'TOMORROW' }
  | { kind: 'YESTERDAY' }
  | { kind: 'THIS_WEEK' }
  | { kind: 'NEXT_WEEK' }
  | { kind: 'LAST_WEEK' }
  | { kind: 'THIS_WEEKEND' }
  | { kind: 'NEXT_WEEKEND' }
  | { kind: 'WEEKEND' }
  | { kind: 'THIS_MONTH' }
  | { kind: 'NEXT_MONTH' }
  | { kind: 'LAST_MONTH' }
  | { kind: 'THIS_YEAR' }
  | { kind: 'NEXT_YEAR' }
  | { kind: 'LAST_YEAR' }
  | { kind: 'THIS_DECADE' }
  | { kind: 'NEXT_DECADE' }
  | { kind: 'LAST_DECADE' }
  | { kind: 'THIS_CENTURY' }
  | { kind: 'NEXT_CENTURY' }
  | { kind: 'LAST_CENTURY' }
  | { kind: 'THIS_HOUR' }
  | { kind: 'NEXT_HOUR' }
  | { kind: 'LAST_HOUR' }
  | { kind: 'RIGHT_NOW' }
  | { kind: 'HOURS_FROM_NOW'; hours: number }
  | { kind: 'HOURS_AGO'; hours: number }
  | { kind: 'MINUTES_FROM_NOW'; minutes: number }
  | { kind: 'MINUTES_AGO'; minutes: number }
  | { kind: 'SECONDS_FROM_NOW'; seconds: number }
  | { kind: 'SECONDS_AGO'; seconds: number }
  | { kind: 'DAYS_FROM_NOW'; days: number }
  | { kind: 'DAYS_AGO'; days: number }
  | { kind: 'WEEKS_FROM_NOW'; weeks: number }
  | { kind: 'WEEKS_AGO'; weeks: number }
  | { kind: 'MONTHS_FROM_NOW'; months: number }
  | { kind: 'MONTHS_AGO'; months: number }
  | { kind: 'YEARS_FROM_NOW'; years: number }
  | { kind: 'YEARS_AGO'; years: number }
  | {
      kind: 'WEEKDAY';
      weekday: Weekday;
      occurrence: 'THIS' | 'NEXT' | 'LAST';
    }
  | { kind: 'NEXT_BUSINESS_DAY' }
  | { kind: 'PREVIOUS_BUSINESS_DAY' }
  | { kind: 'BUSINESS_DAYS_FROM_NOW'; days: number }
  | { kind: 'BUSINESS_DAYS_AGO'; days: number };
