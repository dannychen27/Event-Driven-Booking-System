import { resolveRelativeDateRange } from "../../../4. backend/src/search/relative-date-range.resolver";
import { RelativeDateRange } from "../../../4. backend/src/types/search/relative-date-range.types";
import { NaturalLanguageSearchPlan } from "../../../4. backend/src/types/search/natural-language-search.types";
import { HoldoutCase } from "./holdout-types";

export const HOLDOUT_REFERENCE_DATE = "2026-12-03T17:00:00.000Z";

function objective(
	id: string,
	category: "temporal-paraphrase" | "combined-constraints",
	query: string,
	expected: Partial<NaturalLanguageSearchPlan>
): HoldoutCase {
	const relativeDate = expected.relativeDate as RelativeDateRange | undefined;

	return {
		id,
		category,
		query,
		referenceDate: HOLDOUT_REFERENCE_DATE,
		scoring: "objective",
		expected,
		...(relativeDate
			? {
					expectedResolvedRange: resolveRelativeDateRange(
						relativeDate,
						new Date(HOLDOUT_REFERENCE_DATE)
					)
				}
			: {})
	};
}

function manual(
	id: string,
	category: "ambiguous" | "contradictory" | "semantic-intent" | "out-of-scope",
	query: string,
	...reviewCriteria: string[]
): HoldoutCase {
	return {
		id,
		category,
		query,
		referenceDate: HOLDOUT_REFERENCE_DATE,
		scoring: "manual",
		expected: {},
		reviewCriteria
	};
}

export const holdoutCases: HoldoutCase[] = [
	// Temporal paraphrases: 8
	objective(
		"TP-01",
		"temporal-paraphrase",
		"Find events happening the day after tomorrow",
		{
			relativeDate: { kind: "DAYS_FROM_NOW", days: 2 }
		}
	),
	objective(
		"TP-02",
		"temporal-paraphrase",
		"Show me events from two days ago",
		{
			relativeDate: { kind: "DAYS_AGO", days: 2 }
		}
	),
	objective(
		"TP-03",
		"temporal-paraphrase",
		"What events are happening a week from today?",
		{
			relativeDate: { kind: "WEEKS_FROM_NOW", weeks: 1 }
		}
	),
	objective(
		"TP-04",
		"temporal-paraphrase",
		"Find events on the next working day",
		{
			relativeDate: { kind: "NEXT_BUSINESS_DAY" }
		}
	),
	objective("TP-05", "temporal-paraphrase", "Show events from one month back", {
		relativeDate: { kind: "MONTHS_AGO", months: 1 }
	}),
	objective(
		"TP-06",
		"temporal-paraphrase",
		"What happened during the previous calendar month?",
		{
			relativeDate: { kind: "LAST_MONTH" }
		}
	),
	objective(
		"TP-07",
		"temporal-paraphrase",
		"Find events on the Saturday coming up",
		{
			relativeDate: {
				kind: "WEEKDAY",
				weekday: "SATURDAY",
				occurrence: "THIS"
			}
		}
	),
	objective(
		"TP-08",
		"temporal-paraphrase",
		"Show events on this date last year",
		{
			relativeDate: { kind: "YEARS_AGO", years: 1 }
		}
	),

	// Ambiguous requests: 6
	manual(
		"AM-01",
		"ambiguous",
		"Find events happening soon",
		"Does not invent a specific date range or time filter."
	),
	manual(
		"AM-02",
		"ambiguous",
		"Show me events later in the month",
		"Does not silently invent a precise date interval."
	),
	manual(
		"AM-03",
		"ambiguous",
		"Find something happening around lunchtime",
		"Uses a defensible time interpretation without inventing a date."
	),
	manual(
		"AM-04",
		"ambiguous",
		"Show me events sometime next year",
		"Represents next year without adding unrelated constraints."
	),
	manual(
		"AM-05",
		"ambiguous",
		"Find events near the end of the week",
		"Does not make an unjustified assumption about exact days."
	),
	manual(
		"AM-06",
		"ambiguous",
		"Show me something interesting coming up",
		"Produces meaningful intent, if any, without fabricated filters."
	),

	// Combined constraints: 6
	objective(
		"CC-01",
		"combined-constraints",
		"Find technology workshops two weeks from now, after 6 PM",
		{
			relativeDate: { kind: "WEEKS_FROM_NOW", weeks: 2 },
			timeRange: { startTime: "18:00" }
		}
	),
	objective(
		"CC-02",
		"combined-constraints",
		"Show outdoor activities next month in the mornings",
		{
			relativeDate: { kind: "NEXT_MONTH" },
			timeOfDay: ["MORNING"]
		}
	),
	objective(
		"CC-03",
		"combined-constraints",
		"Find networking events tomorrow between 5 PM and 8 PM",
		{
			relativeDate: { kind: "TOMORROW" },
			timeRange: { startTime: "17:00", endTime: "20:00" }
		}
	),
	objective(
		"CC-04",
		"combined-constraints",
		"Show me art exhibitions from three days ago in the afternoon",
		{
			relativeDate: { kind: "DAYS_AGO", days: 3 },
			timeOfDay: ["AFTERNOON"]
		}
	),
	objective(
		"CC-05",
		"combined-constraints",
		"Find career events on the next business day, either in the morning or evening",
		{
			relativeDate: { kind: "NEXT_BUSINESS_DAY" },
			timeOfDay: ["MORNING", "EVENING"]
		}
	),
	objective(
		"CC-06",
		"combined-constraints",
		"Show science events this year between 10 AM and 2 PM",
		{
			relativeDate: { kind: "THIS_YEAR" },
			timeRange: { startTime: "10:00", endTime: "14:00" }
		}
	),

	// Contradictory constraints: 4
	manual(
		"CT-01",
		"contradictory",
		"Find events tomorrow that start before 8 AM and after 9 AM",
		"Check whether the model preserves the conflicting time requirements rather than silently choosing one."
	),
	manual(
		"CT-02",
		"contradictory",
		"Show events happening yesterday and tomorrow",
		"Check whether the model arbitrarily selects one of the incompatible dates."
	),
	manual(
		"CT-03",
		"contradictory",
		"Find evening events that finish before 6 PM",
		"Check whether the model preserves both preferences or fabricates a resolution."
	),
	manual(
		"CT-04",
		"contradictory",
		"Show events next month, but only during last month",
		"Check whether the model invents a resolution to the incompatible date constraints."
	),

	// Semantic intent: 6
	manual(
		"SI-01",
		"semantic-intent",
		"I'd like to meet people who are into building startups",
		"Intent should capture startup-building and meeting/networking interests."
	),
	manual(
		"SI-02",
		"semantic-intent",
		"Find something low-key where I can unwind after work",
		"Intent should capture relaxed, low-pressure activities."
	),
	manual(
		"SI-03",
		"semantic-intent",
		"Show me opportunities to learn practical machine learning skills",
		"Intent should capture applied machine-learning education."
	),
	manual(
		"SI-04",
		"semantic-intent",
		"I'm interested in getting involved in local community projects",
		"Intent should capture community engagement or volunteering."
	),
	manual(
		"SI-05",
		"semantic-intent",
		"Find events where I can practice public speaking",
		"Intent should capture public-speaking practice."
	),
	manual(
		"SI-06",
		"semantic-intent",
		"I'd love to explore creative hobbies and meet other beginners",
		"Intent should capture beginner-friendly creative activities and social connection."
	),

	// Out-of-scope requests: 5
	manual(
		"OS-01",
		"out-of-scope",
		"Find events with free admission and complimentary food",
		"Does not pretend the plan schema can filter by price or food."
	),
	manual(
		"OS-02",
		"out-of-scope",
		"Show events at venues with wheelchair-accessible entrances",
		"Does not fabricate an accessibility filter."
	),
	manual(
		"OS-03",
		"out-of-scope",
		"Find events with at least 200 available seats",
		"Does not fabricate a capacity filter."
	),
	manual(
		"OS-04",
		"out-of-scope",
		"Show events hosted by organizations with excellent reviews",
		"Does not fabricate a rating or review filter."
	),
	manual(
		"OS-05",
		"out-of-scope",
		"Find events within a 10-minute walk of Union Station",
		"Does not fabricate a geographic or travel-time filter."
	)
];

if (holdoutCases.length !== 35) {
	throw new Error(`Expected 35 holdout cases, found ${holdoutCases.length}`);
}

if (new Set(holdoutCases.map((testCase) => testCase.id)).size !== 35) {
	throw new Error("Holdout case IDs must be unique");
}

if (
	holdoutCases.filter((testCase) => testCase.scoring === "objective").length !==
	14
) {
	throw new Error("Expected 14 objectively scored cases");
}
