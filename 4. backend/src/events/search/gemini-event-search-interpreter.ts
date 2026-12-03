import { GoogleGenAI } from '@google/genai';
import { NaturalLanguageSearchPlan } from '../../types/search/natural-language-search.types';
import { GEMINI_MODEL } from '../../ai/gemini/constants/gemini.constants';
import { NATURAL_LANGUAGE_SEARCH_SCHEMA } from '../../ai/gemini/gemini-schemas';
import { GeminiClient } from '../../types/ai/gemini/gemini.types';
import { formatTorontoDate } from '../../helpers/shared/DateHelpers';
import { createGeminiClientConfig } from '../../ai/gemini/gemini-client-config';
import { parseNaturalLanguageSearchPlan } from './ParseNaturalLanguageSearchInterpreterHelpers';

export class GeminiEventSearchInterpreter {
  private readonly client: GeminiClient | undefined;

  constructor(
    private readonly apiKey: string,
    client?: GeminiClient,
    private readonly now: () => Date = () => new Date(),
  ) {
    if (apiKey.trim()) {
      this.client = client ?? new GoogleGenAI(createGeminiClientConfig(apiKey));
    } else {
      this.client = client;
    }
  }

  async interpret(request: string): Promise<NaturalLanguageSearchPlan> {
    if (!this.apiKey.trim()) {
      throw new Error('Gemini API key is required');
    }

    if (!request.trim()) {
      throw new Error('Search request must not be empty');
    }

    if (!this.client) {
      throw new Error('Gemini API key is required');
    }

    const response = await this.client.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        'ROLE',
        "Interpret the user's event search request as a natural-language search plan.",

        '',

        'INTENT EXTRACTION',
        'Use intent to summarize the semantic event preferences the user expresses.',
        'Do not reduce intent to literal keywords or require exact phrase matches.',
        'For example, "something relaxing outdoors" expresses an intent for calm outdoor activities.',
        'Omit intent when the user expresses no event preference beyond dates.',

        '',

        'DATE INTERPRETATION',
        'For relative-date expressions, return a structured relativeDate object using the schema.',
        'Do not calculate absolute date boundaries for relative-date expressions.',
        'Omit startAfter and startBefore when using relativeDate.',
        'In particular, represent "this month" as { kind: "THIS_MONTH" } and "next month" as { kind: "NEXT_MONTH" }; do not convert these relative expressions into absolute date boundaries.',
        'Use TODAY, TOMORROW, or YESTERDAY for those calendar-day expressions.',
        'Use THIS_WEEK, NEXT_WEEK, or LAST_WEEK for calendar-week expressions. Weeks run Sunday through Saturday in the America/Toronto timezone.',
        'Use THIS_WEEKEND or NEXT_WEEKEND for weekend expressions.',
        'Use DAYS_FROM_NOW or DAYS_AGO for calendar-day offsets.',
        'Use YEARS_FROM_NOW or YEARS_AGO for offsets relative to the same calendar date in another year.',
        'Use THIS_YEAR, NEXT_YEAR, or LAST_YEAR for calendar-year periods. "This date last year" and "one year ago" mean YEARS_AGO; "last year" and "during the previous calendar year" mean LAST_YEAR.',
        'Use WEEKDAY with exactly three fields: kind, weekday, and occurrence.',
        'Set weekday to the named day and occurrence to THIS, NEXT, or LAST according to the user wording.',
        'For example, "this Friday" means { kind: "WEEKDAY", weekday: "FRIDAY", occurrence: "THIS" }.',
        'For example, "next Monday" means { kind: "WEEKDAY", weekday: "MONDAY", occurrence: "NEXT" }.',
        'For example, "last Tuesday" means { kind: "WEEKDAY", weekday: "TUESDAY", occurrence: "LAST" }.',
        'Never include days, weeks, months, years, hours, minutes, or seconds in a WEEKDAY object.',
        'Do not represent a named weekday using a numeric offset.',
        'Use NEXT_BUSINESS_DAY or PREVIOUS_BUSINESS_DAY for the next or previous business day.',
        'Use BUSINESS_DAYS_FROM_NOW or BUSINESS_DAYS_AGO for business-day offsets.',
        'For explicit absolute dates or date ranges, use startAfter and startBefore as ISO 8601 date strings.',
        'For an inclusive end date in an explicit date range, set startBefore to midnight at the beginning of the following calendar day (exclusive). Never use 23:59:59 as an end boundary.',
        'For a named calendar month without relative wording (for example, "in December"), interpret it as the entire calendar month.',
        'Do not apply this absolute-month rule to relative expressions such as "this month" or "next month"; use the corresponding relativeDate object instead.',
        'Use the first day of that month as startAfter and the first day of the following month as startBefore (exclusive).',
        'For example, with current date 2026-11-20, "in December" means startAfter: "2026-12-01T00:00:00-05:00" and startBefore: "2027-01-01T00:00:00-05:00".',
        'Choose the next occurrence of a named month: use the current year if the month has not passed yet, otherwise use the following year.',
        'Interpret month boundaries as midnight in the America/Toronto timezone, using the correct UTC offset for each boundary.',
        'Do not use relativeDate for explicit absolute dates.',
        'Interpret relative dates using the current date and timezone below.',

        '',

        'TIME INTERPRETATION',
        'Time-of-day preferences such as "in the morning", "this evening", or "at night" do not imply a calendar date. Do not add relativeDate unless the user explicitly specifies or clearly implies a date.',
        'Interpret all event times in the America/Toronto timezone.',
        'Use timeOfDay as an array of one or more named periods: EARLY_MORNING (05:00–08:00), MORNING (08:00–12:00), AFTERNOON (12:00–17:00), EVENING (17:00–21:00), and NIGHT (21:00–05:00 the following day).',
        'When the user requests multiple named periods, include every requested period in the timeOfDay array. For example, "morning or evening" means ["MORNING", "EVENING"].',
        'Multiple timeOfDay periods are combined using OR: an event may match any selected period.',
        'Named periods use start-inclusive and end-exclusive boundaries.',
        'Use timeRange for explicit clock-time constraints, with startTime and endTime formatted as HH:mm.',
        'For requests such as "after 8 PM", use startTime: "20:00". For requests such as "before 10 AM", use endTime: "10:00".',
        'For explicit ranges crossing midnight, such as "between 10 PM and 2 AM", use startTime: "22:00" and endTime: "02:00".',
        'Time ranges use start-inclusive and end-exclusive boundaries; a range crossing midnight wraps into the following day.',
        'Both timeOfDay and timeRange may be returned when the user specifies both; the backend will intersect the timeRange with the union of the selected periods.',
        'Omit timeOfDay and timeRange when the user expresses no time preference.',

        '',

        'GENERAL RULES',
        'Omit fields the user did not specify or imply.',

        '',

        'OUTPUT CONSTRAINTS',
        'Return only fields supported by the schema.',

        '',

        'CURRENT DATE AND TIMEZONE',
        `Current date: ${formatTorontoDate(this.now())}`,
        'Timezone: America/Toronto.',

        '',

        `USER REQUEST: ${request}`,
      ].join('\n'),
      config: {
        responseMimeType: 'application/json',
        responseJsonSchema: NATURAL_LANGUAGE_SEARCH_SCHEMA,
      },
    });

    if (!response.text) {
      throw new Error('Gemini returned an empty response');
    }

    return parseNaturalLanguageSearchPlan(response.text);
  }
}
