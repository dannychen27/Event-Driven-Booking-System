import { BenchmarkCase } from "./benchmark-types";

const REFERENCE_DATE = "2026-12-03T17:00:00.000Z";

export const benchmarkCases: BenchmarkCase[] = [
  // Semantic intent: 10
  {
    id: "semantic-01",
    description: "Manual review: relaxing outdoor activities",
    category: "semantic-intent",
    query: "Find something relaxing outdoors",
    referenceDate: REFERENCE_DATE,
    expected: {},
    reviewIntent: true
  },
  {
    id: "semantic-02",
    description: "Manual review: live music",
    category: "semantic-intent",
    query: "I want to listen to live music",
    referenceDate: REFERENCE_DATE,
    expected: {},
    reviewIntent: true
  },
  {
    id: "semantic-03",
    description: "Manual review: family-friendly activities",
    category: "semantic-intent",
    query: "Find some fun activities for families with children",
    referenceDate: REFERENCE_DATE,
    expected: {},
    reviewIntent: true
  },
  {
    id: "semantic-04",
    description: "Manual review: networking with software developers",
    category: "semantic-intent",
    query: "Show me opportunities to meet other software developers",
    referenceDate: REFERENCE_DATE,
    expected: {},
    reviewIntent: true
  },
  {
    id: "semantic-05",
    description: "Manual review: food festivals and culinary experiences",
    category: "semantic-intent",
    query: "I am interested in food festivals and culinary experiences",
    referenceDate: REFERENCE_DATE,
    expected: {},
    reviewIntent: true
  },
  {
    id: "semantic-06",
    description: "Manual review: art exhibitions and creative workshops",
    category: "semantic-intent",
    query: "Find art exhibitions and creative workshops",
    referenceDate: REFERENCE_DATE,
    expected: {},
    reviewIntent: true
  },
  {
    id: "semantic-07",
    description: "Manual review: comedy performances",
    category: "semantic-intent",
    query: "Show me comedy performances",
    referenceDate: REFERENCE_DATE,
    expected: {},
    reviewIntent: true
  },
  {
    id: "semantic-08",
    description: "Manual review: fitness and active activities",
    category: "semantic-intent",
    query: "I want to do something active and improve my fitness",
    referenceDate: REFERENCE_DATE,
    expected: {},
    reviewIntent: true
  },
  {
    id: "semantic-09",
    description: "Manual review: educational science and technology talks",
    category: "semantic-intent",
    query: "Find educational talks about science and technology",
    referenceDate: REFERENCE_DATE,
    expected: {},
    reviewIntent: true
  },
  {
    id: "semantic-10",
    description: "Manual review: quiet and relaxing activities",
    category: "semantic-intent",
    query: "Show me quiet activities where I can unwind",
    referenceDate: REFERENCE_DATE,
    expected: {},
    reviewIntent: true
  },

  // Relative dates: 10
  {
    id: "relative-01",
    description: "Testing TODAY",
    category: "relative-date",
    query: "Find events today",
    referenceDate: REFERENCE_DATE,
    expected: { relativeDate: { kind: "TODAY" } },
    expectedResolvedRange: {
      startAfter: "2026-12-03T05:00:00.000Z",
      startBefore: "2026-12-04T05:00:00.000Z"
    }
  },
  {
    id: "relative-02",
    description: "Testing TOMORROW",
    category: "relative-date",
    query: "Show me events tomorrow",
    referenceDate: REFERENCE_DATE,
    expected: { relativeDate: { kind: "TOMORROW" } },
    expectedResolvedRange: {
      startAfter: "2026-12-04T05:00:00.000Z",
      startBefore: "2026-12-05T05:00:00.000Z"
    }
  },
  {
    id: "relative-03",
    description: "Testing YESTERDAY",
    category: "relative-date",
    query: "Find events yesterday",
    referenceDate: REFERENCE_DATE,
    expected: { relativeDate: { kind: "YESTERDAY" } },
    expectedResolvedRange: {
      startAfter: "2026-12-02T05:00:00.000Z",
      startBefore: "2026-12-03T05:00:00.000Z"
    }
  },
  {
    id: "relative-04",
    description: "Testing THIS_WEEKEND",
    category: "relative-date",
    query: "What is happening this weekend?",
    referenceDate: REFERENCE_DATE,
    expected: { relativeDate: { kind: "THIS_WEEKEND" } },
    expectedResolvedRange: {
      startAfter: "2026-12-05T05:00:00.000Z",
      startBefore: "2026-12-07T05:00:00.000Z"
    }
  },
  {
    id: "relative-05",
    description: "Testing NEXT_WEEKEND",
    category: "relative-date",
    query: "Find events next weekend",
    referenceDate: REFERENCE_DATE,
    expected: { relativeDate: { kind: "NEXT_WEEKEND" } },
    expectedResolvedRange: {
      startAfter: "2026-12-12T05:00:00.000Z",
      startBefore: "2026-12-14T05:00:00.000Z"
    }
  },
  {
    id: "relative-06",
    description: "Testing NEXT_WEEK",
    category: "relative-date",
    query: "Show events next week",
    referenceDate: REFERENCE_DATE,
    expected: { relativeDate: { kind: "NEXT_WEEK" } },
    expectedResolvedRange: {
      startAfter: "2026-12-06T05:00:00.000Z",
      startBefore: "2026-12-13T05:00:00.000Z"
    }
  },
  {
    id: "relative-07",
    description: "Testing THIS_MONTH",
    category: "relative-date",
    query: "Find events this month",
    referenceDate: REFERENCE_DATE,
    expected: { relativeDate: { kind: "THIS_MONTH" } },
    expectedResolvedRange: {
      startAfter: "2026-12-01T05:00:00.000Z",
      startBefore: "2027-01-01T05:00:00.000Z"
    }
  },
  {
    id: "relative-08",
    description: "Testing DAYS_FROM_NOW (3 days)",
    category: "relative-date",
    query: "Show events in three days",
    referenceDate: REFERENCE_DATE,
    expected: { relativeDate: { kind: "DAYS_FROM_NOW", days: 3 } },
    expectedResolvedRange: {
      startAfter: "2026-12-06T05:00:00.000Z",
      startBefore: "2026-12-07T05:00:00.000Z"
    }
  },
  {
    id: "relative-09",
    description: "Testing WEEKS_FROM_NOW (2 weeks)",
    category: "relative-date",
    query: "Find events two weeks from now",
    referenceDate: REFERENCE_DATE,
    expected: { relativeDate: { kind: "WEEKS_FROM_NOW", weeks: 2 } },
    expectedResolvedRange: {
      startAfter: "2026-12-17T05:00:00.000Z",
      startBefore: "2026-12-18T05:00:00.000Z"
    }
  },
  {
    id: "relative-10",
    description: "Testing NEXT_YEAR",
    category: "relative-date",
    query: "Show events next year",
    referenceDate: REFERENCE_DATE,
    expected: { relativeDate: { kind: "NEXT_YEAR" } },
    expectedResolvedRange: {
      startAfter: "2027-01-01T05:00:00.000Z",
      startBefore: "2028-01-01T05:00:00.000Z"
    }
  },

  // Weekdays and business days: 8
  {
    id: "weekday-01",
    description: "Testing WEEKDAY: this Friday",
    category: "weekday-business-day",
    query: "Find events this Friday",
    referenceDate: REFERENCE_DATE,
    expected: {
      relativeDate: { kind: "WEEKDAY", weekday: "FRIDAY", occurrence: "THIS" }
    },
    expectedResolvedRange: {
      startAfter: "2026-12-04T05:00:00.000Z",
      startBefore: "2026-12-05T05:00:00.000Z"
    }
  },
  {
    id: "weekday-02",
    description: "Testing WEEKDAY: next Monday",
    category: "weekday-business-day",
    query: "Show me events next Monday",
    referenceDate: REFERENCE_DATE,
    expected: {
      relativeDate: { kind: "WEEKDAY", weekday: "MONDAY", occurrence: "NEXT" }
    },
    expectedResolvedRange: {
      startAfter: "2026-12-07T05:00:00.000Z",
      startBefore: "2026-12-08T05:00:00.000Z"
    }
  },
  {
    id: "weekday-03",
    description: "Testing WEEKDAY: last Tuesday",
    category: "weekday-business-day",
    query: "Find events last Tuesday",
    referenceDate: REFERENCE_DATE,
    expected: {
      relativeDate: { kind: "WEEKDAY", weekday: "TUESDAY", occurrence: "LAST" }
    },
    expectedResolvedRange: {
      startAfter: "2026-12-01T05:00:00.000Z",
      startBefore: "2026-12-02T05:00:00.000Z"
    }
  },
  {
    id: "weekday-04",
    description: "Testing WEEKDAY: next Wednesday",
    category: "weekday-business-day",
    query: "What is happening next Wednesday?",
    referenceDate: REFERENCE_DATE,
    expected: {
      relativeDate: { kind: "WEEKDAY", weekday: "WEDNESDAY", occurrence: "NEXT" }
    },
    expectedResolvedRange: {
      startAfter: "2026-12-09T05:00:00.000Z",
      startBefore: "2026-12-10T05:00:00.000Z"
    }
  },
  {
    id: "weekday-05",
    description: "Testing NEXT_BUSINESS_DAY",
    category: "weekday-business-day",
    query: "Find events on the next business day",
    referenceDate: REFERENCE_DATE,
    expected: { relativeDate: { kind: "NEXT_BUSINESS_DAY" } },
    expectedResolvedRange: {
      startAfter: "2026-12-04T05:00:00.000Z",
      startBefore: "2026-12-05T05:00:00.000Z"
    }
  },
  {
    id: "weekday-06",
    description: "Testing PREVIOUS_BUSINESS_DAY",
    category: "weekday-business-day",
    query: "Show events on the previous business day",
    referenceDate: REFERENCE_DATE,
    expected: { relativeDate: { kind: "PREVIOUS_BUSINESS_DAY" } },
    expectedResolvedRange: {
      startAfter: "2026-12-02T05:00:00.000Z",
      startBefore: "2026-12-03T05:00:00.000Z"
    }
  },
  {
    id: "weekday-07",
    description: "Testing BUSINESS_DAYS_FROM_NOW (2 days)",
    category: "weekday-business-day",
    query: "Find events in two business days",
    referenceDate: REFERENCE_DATE,
    expected: { relativeDate: { kind: "BUSINESS_DAYS_FROM_NOW", days: 2 } },
    expectedResolvedRange: {
      startAfter: "2026-12-07T05:00:00.000Z",
      startBefore: "2026-12-08T05:00:00.000Z"
    }
  },
  {
    id: "weekday-08",
    description: "Testing BUSINESS_DAYS_AGO (3 days)",
    category: "weekday-business-day",
    query: "Show events three business days ago",
    referenceDate: REFERENCE_DATE,
    expected: { relativeDate: { kind: "BUSINESS_DAYS_AGO", days: 3 } },
    expectedResolvedRange: {
      startAfter: "2026-11-30T05:00:00.000Z",
      startBefore: "2026-12-01T05:00:00.000Z"
    }
  },

  // Time constraints: 8
  {
    id: "time-01",
    description: "Testing MORNING",
    category: "time-constraint",
    query: "Find events in the morning",
    referenceDate: REFERENCE_DATE,
    expected: { timeOfDay: ["MORNING"] }
  },
  {
    id: "time-02",
    description: "Testing EVENING",
    category: "time-constraint",
    query: "Show me events in the evening",
    referenceDate: REFERENCE_DATE,
    expected: { timeOfDay: ["EVENING"] }
  },
  {
    id: "time-03",
    description: "Testing EARLY_MORNING",
    category: "time-constraint",
    query: "Find events early in the morning",
    referenceDate: REFERENCE_DATE,
    expected: { timeOfDay: ["EARLY_MORNING"] }
  },
  {
    id: "time-04",
    description: "Testing AFTERNOON",
    category: "time-constraint",
    query: "Show events in the afternoon",
    referenceDate: REFERENCE_DATE,
    expected: { timeOfDay: ["AFTERNOON"] }
  },
  {
    id: "time-05",
    description: "Testing NIGHT",
    category: "time-constraint",
    query: "Find events at night",
    referenceDate: REFERENCE_DATE,
    expected: { timeOfDay: ["NIGHT"] }
  },
  {
    id: "time-06",
    description: "Testing multiple time periods: MORNING + EVENING",
    category: "time-constraint",
    query: "Show events in the morning or evening",
    referenceDate: REFERENCE_DATE,
    expected: { timeOfDay: ["MORNING", "EVENING"] }
  },
  {
    id: "time-07",
    description: "Testing time range: after 8 PM",
    category: "time-constraint",
    query: "Find events after 8 PM",
    referenceDate: REFERENCE_DATE,
    expected: { timeRange: { startTime: "20:00" } }
  },
  {
    id: "time-08",
    description: "Testing overnight time range: 10 PM–2 AM",
    category: "time-constraint",
    query: "Show events between 10 PM and 2 AM",
    referenceDate: REFERENCE_DATE,
    expected: { timeRange: { startTime: "22:00", endTime: "02:00" } }
  },

  // Absolute dates: 6
  {
    id: "absolute-01",
    description: "Testing a single absolute date",
    category: "absolute-date",
    query: "Find events on December 10, 2026",
    referenceDate: REFERENCE_DATE,
    expected: {
      startAfter: "2026-12-10T00:00:00-05:00",
      startBefore: "2026-12-11T00:00:00-05:00"
    }
  },
  {
    id: "absolute-02",
    description: "Testing an absolute date range",
    category: "absolute-date",
    query: "Show events from December 12 to December 14, 2026",
    referenceDate: REFERENCE_DATE,
    expected: {
      startAfter: "2026-12-12T00:00:00-05:00",
      startBefore: "2026-12-15T00:00:00-05:00"
    }
  },
  {
    id: "absolute-03",
    description: "Testing an absolute calendar month",
    category: "absolute-date",
    query: "Find events in December",
    referenceDate: REFERENCE_DATE,
    expected: {
      startAfter: "2026-12-01T00:00:00-05:00",
      startBefore: "2027-01-01T00:00:00-05:00"
    }
  },
  {
    id: "absolute-04",
    description: "Testing a single absolute date in the next year",
    category: "absolute-date",
    query: "Show events on January 15, 2027",
    referenceDate: REFERENCE_DATE,
    expected: {
      startAfter: "2027-01-15T00:00:00-05:00",
      startBefore: "2027-01-16T00:00:00-05:00"
    }
  },
  {
    id: "absolute-05",
    description: "Testing an inclusive absolute date range",
    category: "absolute-date",
    query: "Find events from December 20 through December 22, 2026",
    referenceDate: REFERENCE_DATE,
    expected: {
      startAfter: "2026-12-20T00:00:00-05:00",
      startBefore: "2026-12-23T00:00:00-05:00"
    }
  },
  {
    id: "absolute-06",
    description: "Testing an absolute month in the next year",
    category: "absolute-date",
    query: "Show events in January 2027",
    referenceDate: REFERENCE_DATE,
    expected: {
      startAfter: "2027-01-01T00:00:00-05:00",
      startBefore: "2027-02-01T00:00:00-05:00"
    }
  },

  // Combined constraints: 8
  {
    id: "combined-01",
    description: "Testing THIS_WEEKEND + time range (after 6 PM)",
    category: "combined-constraints",
    query: "Find outdoor events this weekend after 6 PM",
    referenceDate: REFERENCE_DATE,
    expected: {
      relativeDate: { kind: "THIS_WEEKEND" },
      timeRange: { startTime: "18:00" }
    },
    reviewIntent: true,
    expectedResolvedRange: {
      startAfter: "2026-12-05T05:00:00.000Z",
      startBefore: "2026-12-07T05:00:00.000Z"
    }
  },
  {
    id: "combined-02",
    description: "Testing next Friday + EVENING",
    category: "combined-constraints",
    query: "Find live music next Friday evening",
    referenceDate: REFERENCE_DATE,
    expected: {
      relativeDate: { kind: "WEEKDAY", weekday: "FRIDAY", occurrence: "NEXT" },
      timeOfDay: ["EVENING"]
    },
    reviewIntent: true,
    expectedResolvedRange: {
      startAfter: "2026-12-04T05:00:00.000Z",
      startBefore: "2026-12-05T05:00:00.000Z"
    }
  },
  {
    id: "combined-03",
    description: "Testing TOMORROW + MORNING",
    category: "combined-constraints",
    query: "Show family-friendly activities tomorrow morning",
    referenceDate: REFERENCE_DATE,
    expected: {
      relativeDate: { kind: "TOMORROW" },
      timeOfDay: ["MORNING"]
    },
    reviewIntent: true,
    expectedResolvedRange: {
      startAfter: "2026-12-04T05:00:00.000Z",
      startBefore: "2026-12-05T05:00:00.000Z"
    }
  },
  {
    id: "combined-04",
    description: "Testing NEXT_WEEK + time range (8 AM–12 PM)",
    category: "combined-constraints",
    query: "Find technology events next week after 8 AM and before noon",
    referenceDate: REFERENCE_DATE,
    expected: {
      relativeDate: { kind: "NEXT_WEEK" },
      timeRange: { startTime: "08:00", endTime: "12:00" }
    },
    reviewIntent: true,
    expectedResolvedRange: {
      startAfter: "2026-12-06T05:00:00.000Z",
      startBefore: "2026-12-13T05:00:00.000Z"
    }
  },
  {
    id: "combined-05",
    description: "Testing absolute December date range + AFTERNOON",
    category: "combined-constraints",
    query: "Show art events in December in the afternoon",
    referenceDate: REFERENCE_DATE,
    expected: {
      startAfter: "2026-12-01T00:00:00-05:00",
      startBefore: "2027-01-01T00:00:00-05:00",
      timeOfDay: ["AFTERNOON"]
    },
    reviewIntent: true
  },
  {
    id: "combined-06",
    description: "Testing DAYS_FROM_NOW (2 days) + time range (7–10 PM)",
    category: "combined-constraints",
    query: "Find relaxing events in two days between 7 PM and 10 PM",
    referenceDate: REFERENCE_DATE,
    expected: {
      relativeDate: { kind: "DAYS_FROM_NOW", days: 2 },
      timeRange: { startTime: "19:00", endTime: "22:00" }
    },
    reviewIntent: true,
    expectedResolvedRange: {
      startAfter: "2026-12-05T05:00:00.000Z",
      startBefore: "2026-12-06T05:00:00.000Z"
    }
  },
  {
    id: "combined-07",
    description: "Testing NEXT_MONTH + MORNING + AFTERNOON",
    category: "combined-constraints",
    query: "Show science talks next month in the morning or afternoon",
    referenceDate: REFERENCE_DATE,
    expected: {
      relativeDate: { kind: "NEXT_MONTH" },
      timeOfDay: ["MORNING", "AFTERNOON"]
    },
    reviewIntent: true,
    expectedResolvedRange: {
      startAfter: "2027-01-01T05:00:00.000Z",
      startBefore: "2027-02-01T05:00:00.000Z"
    }
  },
  {
    id: "combined-08",
    description: "Testing this Friday + time range (after 5 PM)",
    category: "combined-constraints",
    query: "Find food festivals this Friday after 5 PM",
    referenceDate: REFERENCE_DATE,
    expected: {
      relativeDate: { kind: "WEEKDAY", weekday: "FRIDAY", occurrence: "THIS" },
      timeRange: { startTime: "17:00" }
    },
    reviewIntent: true,
    expectedResolvedRange: {
      startAfter: "2026-12-04T05:00:00.000Z",
      startBefore: "2026-12-05T05:00:00.000Z"
    }
  }
];
