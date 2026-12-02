import { resolveRelativeDateRange } from '../../../4. backend/src/search/relative-date-range.resolver';
import { RelativeDateRange } from '../../../4. backend/src/types/search/relative-date-range.types';

describe('resolveRelativeDateRange', () => {
    const referenceDate = new Date('2026-11-04T17:00:00.000Z');

    const expectRange = (
        relativeDate: RelativeDateRange,
        startAfter: string,
        startBefore: string,
        date = referenceDate,
    ) => {
        expect(resolveRelativeDateRange(relativeDate, date))
            .toEqual({ startAfter, startBefore });
    };

    describe('calendar days', () => {
        it('resolves today', () => {
            expectRange(
                { kind: 'TODAY' },
                '2026-11-04T05:00:00.000Z',
                '2026-11-05T05:00:00.000Z',
            );
        });

        it('resolves tomorrow', () => {
            expectRange(
                { kind: 'TOMORROW' },
                '2026-11-05T05:00:00.000Z',
                '2026-11-06T05:00:00.000Z',
            );
        });

        it('resolves yesterday', () => {
            expectRange(
                { kind: 'YESTERDAY' },
                '2026-11-03T05:00:00.000Z',
                '2026-11-04T05:00:00.000Z',
            );
        });

        it('resolves calendar days from now', () => {
            expectRange(
                { kind: 'DAYS_FROM_NOW', days: 2 },
                '2026-11-06T05:00:00.000Z',
                '2026-11-07T05:00:00.000Z',
            );
        });

        it('resolves calendar days ago', () => {
            expectRange(
                { kind: 'DAYS_AGO', days: 2 },
                '2026-11-02T05:00:00.000Z',
                '2026-11-03T05:00:00.000Z',
            );
        });
    });

    describe('weekends', () => {
        it('resolves this weekend', () => {
            expectRange(
                { kind: 'THIS_WEEKEND' },
                '2026-11-07T05:00:00.000Z',
                '2026-11-09T05:00:00.000Z',
            );
        });

        it('resolves next weekend', () => {
            expectRange(
                { kind: 'NEXT_WEEKEND' },
                '2026-11-14T05:00:00.000Z',
                '2026-11-16T05:00:00.000Z',
            );
        });

        it('resolves a weekend across the spring DST transition', () => {
            expectRange(
                { kind: 'THIS_WEEKEND' },
                '2026-03-07T05:00:00.000Z',
                '2026-03-09T04:00:00.000Z',
                new Date('2026-03-04T17:00:00.000Z'),
            );
        });

        it('resolves a weekend across the fall DST transition', () => {
            expectRange(
                { kind: 'THIS_WEEKEND' },
                '2026-10-31T04:00:00.000Z',
                '2026-11-02T05:00:00.000Z',
                new Date('2026-10-28T17:00:00.000Z'),
            );
        });
    });

    describe('calendar weeks', () => {

        it('resolves this week from Sunday through Saturday', () => {
            expectRange(
                { kind: 'THIS_WEEK' },
                '2026-11-01T04:00:00.000Z',
                '2026-11-08T05:00:00.000Z',
            );
        });

        it('resolves next week from Sunday through Saturday', () => {
            expectRange(
                { kind: 'NEXT_WEEK' },
                '2026-11-08T05:00:00.000Z',
                '2026-11-15T05:00:00.000Z',
            );
        });

        it('resolves last week from Sunday through Saturday', () => {
            expectRange(
                { kind: 'LAST_WEEK' },
                '2026-10-25T04:00:00.000Z',
                '2026-11-01T04:00:00.000Z',
            );
        });

        it('resolves next week correctly when today is Monday', () => {
            expectRange(
                { kind: 'NEXT_WEEK' },
                '2026-11-15T05:00:00.000Z',
                '2026-11-22T05:00:00.000Z',
                new Date('2026-11-09T17:00:00.000Z'),
            );
        });

        it('resolves a week containing the spring DST transition', () => {
            expectRange(
                { kind: 'THIS_WEEK' },
                '2026-03-08T05:00:00.000Z',
                '2026-03-15T04:00:00.000Z',
                new Date('2026-03-11T16:00:00.000Z'),
            );
        });

        it('resolves a week containing the fall DST transition', () => {
            expectRange(
                { kind: 'THIS_WEEK' },
                '2026-11-01T04:00:00.000Z',
                '2026-11-08T05:00:00.000Z',
                new Date('2026-11-04T17:00:00.000Z'),
            );
        });
    });

    describe('named weekdays', () => {
        it('resolves this weekday within the current week', () => {
            expectRange(
                { kind: 'WEEKDAY', weekday: 'MONDAY', occurrence: 'THIS' },
                '2026-11-02T05:00:00.000Z',
                '2026-11-03T05:00:00.000Z',
            );
        });

        it('resolves next occurrence of a weekday', () => {
            expectRange(
                { kind: 'WEEKDAY', weekday: 'FRIDAY', occurrence: 'NEXT' },
                '2026-11-06T05:00:00.000Z',
                '2026-11-07T05:00:00.000Z',
            );
        });

        it('resolves last occurrence of a weekday', () => {
            expectRange(
                { kind: 'WEEKDAY', weekday: 'MONDAY', occurrence: 'LAST' },
                '2026-11-02T05:00:00.000Z',
                '2026-11-03T05:00:00.000Z',
            );
        });

        it('treats next occurrence of today as seven days later', () => {
            expectRange(
                { kind: 'WEEKDAY', weekday: 'WEDNESDAY', occurrence: 'NEXT' },
                '2026-11-11T05:00:00.000Z',
                '2026-11-12T05:00:00.000Z',
            );
        });
    });

    describe('business days', () => {
        it('resolves the next business day', () => {
            expectRange(
                { kind: 'NEXT_BUSINESS_DAY' },
                '2026-11-05T05:00:00.000Z',
                '2026-11-06T05:00:00.000Z',
            );
        });

        it('resolves the previous business day', () => {
            expectRange(
                { kind: 'PREVIOUS_BUSINESS_DAY' },
                '2026-11-03T05:00:00.000Z',
                '2026-11-04T05:00:00.000Z',
            );
        });

        it('skips weekends when moving forward', () => {
            expectRange(
                { kind: 'BUSINESS_DAYS_FROM_NOW', days: 3 },
                '2026-11-09T05:00:00.000Z',
                '2026-11-10T05:00:00.000Z',
            );
        });

        it('skips weekends when moving backward', () => {
            expectRange(
                { kind: 'BUSINESS_DAYS_AGO', days: 3 },
                '2026-10-30T04:00:00.000Z',
                '2026-10-31T04:00:00.000Z',
            );
        });
    });

    describe('timezone and DST', () => {
        it('uses the Toronto calendar date rather than the UTC date', () => {
            expectRange(
                { kind: 'TODAY' },
                '2026-11-04T05:00:00.000Z',
                '2026-11-05T05:00:00.000Z',
                new Date('2026-11-05T02:00:00.000Z'),
            );
        });

        it('resolves a 23-hour calendar day during spring DST', () => {
            expectRange(
                { kind: 'TOMORROW' },
                '2026-03-08T05:00:00.000Z',
                '2026-03-09T04:00:00.000Z',
                new Date('2026-03-07T17:00:00.000Z'),
            );
        });

        it('resolves a 25-hour calendar day during fall DST', () => {
            expectRange(
                { kind: 'TOMORROW' },
                '2026-11-01T04:00:00.000Z',
                '2026-11-02T05:00:00.000Z',
                new Date('2026-10-31T16:00:00.000Z'),
            );
        });
    });

    describe('calendar months and years', () => {
        it('resolves this month', () => {
            expectRange(
                { kind: 'THIS_MONTH' },
                '2026-11-01T04:00:00.000Z',
                '2026-12-01T05:00:00.000Z',
            );
        });

        it('resolves next month', () => {
            expectRange(
                { kind: 'NEXT_MONTH' },
                '2026-12-01T05:00:00.000Z',
                '2027-01-01T05:00:00.000Z',
            );
        });

        it('resolves last month', () => {
            expectRange(
                { kind: 'LAST_MONTH' },
                '2026-10-01T04:00:00.000Z',
                '2026-11-01T04:00:00.000Z',
            );
        });

        it('resolves this year', () => {
            expectRange(
                { kind: 'THIS_YEAR' },
                '2026-01-01T05:00:00.000Z',
                '2027-01-01T05:00:00.000Z',
            );
        });

        it('resolves next year', () => {
            expectRange(
                { kind: 'NEXT_YEAR' },
                '2027-01-01T05:00:00.000Z',
                '2028-01-01T05:00:00.000Z',
            );
        });

        it('resolves last year', () => {
            expectRange(
                { kind: 'LAST_YEAR' },
                '2025-01-01T05:00:00.000Z',
                '2026-01-01T05:00:00.000Z',
            );
        });

        it('resolves this decade', () => {
            expectRange(
                { kind: 'THIS_DECADE' },
                '2020-01-01T05:00:00.000Z',
                '2030-01-01T05:00:00.000Z',
            );
        });

        it('resolves next decade', () => {
            expectRange(
                { kind: 'NEXT_DECADE' },
                '2030-01-01T05:00:00.000Z',
                '2040-01-01T05:00:00.000Z',
            );
        });

        it('resolves last decade', () => {
            expectRange(
                { kind: 'LAST_DECADE' },
                '2010-01-01T05:00:00.000Z',
                '2020-01-01T05:00:00.000Z',
            );
        });

        it('resolves this century using calendar century numbering', () => {
            expectRange(
                { kind: 'THIS_CENTURY' },
                '2001-01-01T05:00:00.000Z',
                '2101-01-01T05:00:00.000Z',
            );
        });

        it('resolves next century using calendar century numbering', () => {
            expectRange(
                { kind: 'NEXT_CENTURY' },
                '2101-01-01T05:00:00.000Z',
                '2201-01-01T05:00:00.000Z',
            );
        });

        it('resolves last century using calendar century numbering', () => {
            expectRange(
                { kind: 'LAST_CENTURY' },
                '1901-01-01T05:00:00.000Z',
                '2001-01-01T05:00:00.000Z',
            );
        });
    });

    describe('relative week, month, and year offsets', () => {
        it('resolves weeks from now', () => {
            expectRange(
                { kind: 'WEEKS_FROM_NOW', weeks: 2 },
                '2026-11-18T05:00:00.000Z',
                '2026-11-19T05:00:00.000Z',
            );
        });

        it('resolves weeks ago', () => {
            expectRange(
                { kind: 'WEEKS_AGO', weeks: 2 },
                '2026-10-21T04:00:00.000Z',
                '2026-10-22T04:00:00.000Z',
            );
        });

        it('resolves months from now using calendar arithmetic', () => {
            expectRange(
                { kind: 'MONTHS_FROM_NOW', months: 2 },
                '2027-01-04T05:00:00.000Z',
                '2027-01-05T05:00:00.000Z',
            );
        });

        it('resolves months ago using calendar arithmetic', () => {
            expectRange(
                { kind: 'MONTHS_AGO', months: 2 },
                '2026-09-04T04:00:00.000Z',
                '2026-09-05T04:00:00.000Z',
            );
        });

        it('resolves years from now during Toronto daylight saving time', () => {
            expectRange(
                { kind: 'YEARS_FROM_NOW', years: 1 },
                '2027-11-04T04:00:00.000Z',
                '2027-11-05T04:00:00.000Z',
            );
        });

        it('resolves years ago', () => {
            expectRange(
                { kind: 'YEARS_AGO', years: 1 },
                '2025-11-04T05:00:00.000Z',
                '2025-11-05T05:00:00.000Z',
            );
        });

        it('clamps month offsets at the end of shorter months', () => {
            expectRange(
                { kind: 'MONTHS_FROM_NOW', months: 1 },
                '2026-02-28T05:00:00.000Z',
                '2026-03-01T05:00:00.000Z',
                new Date('2026-01-31T17:00:00.000Z'),
            );
        });

        it('handles leap-day year offsets', () => {
            expectRange(
                { kind: 'YEARS_FROM_NOW', years: 1 },
                '2025-02-28T05:00:00.000Z',
                '2025-03-01T05:00:00.000Z',
                new Date('2024-02-29T17:00:00.000Z'),
            );
        });
    });

    describe('generic weekend', () => {
        it('resolves the nearest upcoming weekend', () => {
            expectRange(
                { kind: 'WEEKEND' },
                '2026-11-07T05:00:00.000Z',
                '2026-11-09T05:00:00.000Z',
            );
        });

        it('resolves to the current weekend when today is Sunday', () => {
            expectRange(
                { kind: 'WEEKEND' },
                '2026-11-07T05:00:00.000Z',
                '2026-11-09T05:00:00.000Z',
                new Date('2026-11-08T17:00:00.000Z'),
            );
        });
    });

    describe('clock-hour periods', () => {
        it('resolves this hour', () => {
            expectRange(
                { kind: 'THIS_HOUR' },
                '2026-11-04T17:00:00.000Z',
                '2026-11-04T18:00:00.000Z',
            );
        });

        it('resolves next hour', () => {
            expectRange(
                { kind: 'NEXT_HOUR' },
                '2026-11-04T18:00:00.000Z',
                '2026-11-04T19:00:00.000Z',
            );
        });

        it('resolves last hour', () => {
            expectRange(
                { kind: 'LAST_HOUR' },
                '2026-11-04T16:00:00.000Z',
                '2026-11-04T17:00:00.000Z',
            );
        });

        it('preserves distinct hourly buckets during the fall DST repeated hour', () => {
            expectRange(
                { kind: 'THIS_HOUR' },
                '2026-11-01T06:00:00.000Z',
                '2026-11-01T07:00:00.000Z',
                new Date('2026-11-01T06:30:00.000Z'),
            );

            expectRange(
                { kind: 'LAST_HOUR' },
                '2026-11-01T05:00:00.000Z',
                '2026-11-01T06:00:00.000Z',
                new Date('2026-11-01T06:30:00.000Z'),
            );
        });

        it('resolves the hour across the spring DST skipped hour', () => {
            expectRange(
                { kind: 'THIS_HOUR' },
                '2026-03-08T06:00:00.000Z',
                '2026-03-08T07:00:00.000Z',
                new Date('2026-03-08T06:30:00.000Z'),
            );

            expectRange(
                { kind: 'NEXT_HOUR' },
                '2026-03-08T07:00:00.000Z',
                '2026-03-08T08:00:00.000Z',
                new Date('2026-03-08T06:30:00.000Z'),
            );
        });
    });

    it('resolves right now to the current Toronto-local minute', () => {
        expectRange(
            { kind: 'RIGHT_NOW' },
            '2026-11-04T17:00:00.000Z',
            '2026-11-04T17:01:00.000Z',
        );
    });

    describe('relative hour, minute, and second offsets', () => {
        it('resolves hours from now', () => {
            expectRange(
                { kind: 'HOURS_FROM_NOW', hours: 2 },
                '2026-11-04T19:00:00.000Z',
                '2026-11-04T20:00:00.000Z',
            );
        });

        it('resolves hours ago', () => {
            expectRange(
                { kind: 'HOURS_AGO', hours: 2 },
                '2026-11-04T15:00:00.000Z',
                '2026-11-04T16:00:00.000Z',
            );
        });

        it('resolves minutes from now', () => {
            expectRange(
                { kind: 'MINUTES_FROM_NOW', minutes: 30 },
                '2026-11-04T17:30:00.000Z',
                '2026-11-04T17:31:00.000Z',
            );
        });

        it('resolves minutes ago', () => {
            expectRange(
                { kind: 'MINUTES_AGO', minutes: 30 },
                '2026-11-04T16:30:00.000Z',
                '2026-11-04T16:31:00.000Z',
            );
        });

        it('resolves seconds from now', () => {
            expectRange(
                { kind: 'SECONDS_FROM_NOW', seconds: 45 },
                '2026-11-04T17:00:45.000Z',
                '2026-11-04T17:00:46.000Z',
            );
        });

        it('resolves seconds ago', () => {
            expectRange(
                { kind: 'SECONDS_AGO', seconds: 45 },
                '2026-11-04T16:59:15.000Z',
                '2026-11-04T16:59:16.000Z',
            );
        });

        it('resolves minute offsets across midnight', () => {
            expectRange(
                { kind: 'MINUTES_FROM_NOW', minutes: 30 },
                '2026-11-05T00:15:00.000Z',
                '2026-11-05T00:16:00.000Z',
                new Date('2026-11-04T23:45:30.000Z'),
            );
        });
    });

    describe('validation', () => {
        it.each([0, -1, 1.5, 366])(
            'rejects invalid calendar-day offset %s',
            (days) => {
                expect(() =>
                    resolveRelativeDateRange(
                        { kind: 'DAYS_FROM_NOW', days },
                        referenceDate,
                    ),
                ).toThrow();
            },
        );

        it.each([0, -1, 1.5, 366])(
            'rejects invalid business-day offset %s',
            (days) => {
                expect(() =>
                    resolveRelativeDateRange(
                        { kind: 'BUSINESS_DAYS_FROM_NOW', days },
                        referenceDate,
                    ),
                ).toThrow();
            },
        );

        it.each([
            { kind: 'WEEKS_FROM_NOW', weeks: 0 },
            { kind: 'WEEKS_AGO', weeks: 53 },
            { kind: 'MONTHS_FROM_NOW', months: -1 },
            { kind: 'MONTHS_AGO', months: 25 },
            { kind: 'YEARS_FROM_NOW', years: 1.5 },
            { kind: 'YEARS_AGO', years: 11 },
            { kind: 'HOURS_FROM_NOW', hours: 0 },
            { kind: 'HOURS_AGO', hours: 721 },
            { kind: 'MINUTES_FROM_NOW', minutes: 0 },
            { kind: 'MINUTES_AGO', minutes: 1441 },
            { kind: 'SECONDS_FROM_NOW', seconds: 0 },
            { kind: 'SECONDS_AGO', seconds: 86401 },
        ] as const)(
            'rejects invalid relative offset %j',
            (relativeDate) => {
                expect(() =>
                    resolveRelativeDateRange(
                        relativeDate as RelativeDateRange,
                        referenceDate,
                    ),
                ).toThrow();
            },
        );

        it('rejects an invalid reference date', () => {
            expect(() =>
                resolveRelativeDateRange(
                    { kind: 'TODAY' },
                    new Date('invalid'),
                ),
            ).toThrow(/reference date/i);
        });
    });
});
