import { NATURAL_LANGUAGE_SEARCH_SCHEMA } from "../../../4. backend/src/ai/gemini/gemini-schemas";


describe("NATURAL_LANGUAGE_SEARCH_SCHEMA", () => {

    it("should not require any search properties", () => {
        expect(NATURAL_LANGUAGE_SEARCH_SCHEMA).not.toHaveProperty("required");
    });

    it("should expose past/future inclusion properties as optional booleans", () => {
        expect(NATURAL_LANGUAGE_SEARCH_SCHEMA.properties.includePastEvents)
            .toEqual({ type: "BOOLEAN" });

        expect(NATURAL_LANGUAGE_SEARCH_SCHEMA.properties.includeFutureEvents)
            .toEqual({ type: "BOOLEAN" });
    });

    it("should expose time-of-day as an optional array of enum values", () => {
        expect(NATURAL_LANGUAGE_SEARCH_SCHEMA.properties.timeOfDay).toEqual({
            type: "ARRAY",
            items: {
                type: "STRING",
                enum: [
                    "EARLY_MORNING",
                    "MORNING",
                    "AFTERNOON",
                    "EVENING",
                    "NIGHT",
                ],
            },
        });
    });

    it("should expose time-range as an optional object with optional string boundaries", () => {
        expect(NATURAL_LANGUAGE_SEARCH_SCHEMA.properties.timeRange).toEqual({
            type: "OBJECT",
            properties: {
                startTime: { type: "STRING" },
                endTime: { type: "STRING" },
            },
            propertyOrdering: ["startTime", "endTime"],
        });
    });

    it("should expose all supported relative-date kinds and offset fields", () => {
        const relativeDate = NATURAL_LANGUAGE_SEARCH_SCHEMA.properties.relativeDate;

        expect(relativeDate.properties.kind.enum).toEqual(expect.arrayContaining([
            "TODAY",
            "TOMORROW",
            "YESTERDAY",
            "THIS_WEEK",
            "NEXT_WEEK",
            "LAST_WEEK",
            "THIS_WEEKEND",
            "NEXT_WEEKEND",
            "WEEKEND",
            "THIS_MONTH",
            "NEXT_MONTH",
            "LAST_MONTH",
            "THIS_YEAR",
            "NEXT_YEAR",
            "LAST_YEAR",
            "THIS_DECADE",
            "NEXT_DECADE",
            "LAST_DECADE",
            "THIS_CENTURY",
            "NEXT_CENTURY",
            "LAST_CENTURY",
            "THIS_HOUR",
            "NEXT_HOUR",
            "LAST_HOUR",
            "RIGHT_NOW",
            "HOURS_FROM_NOW",
            "HOURS_AGO",
            "MINUTES_FROM_NOW",
            "MINUTES_AGO",
            "SECONDS_FROM_NOW",
            "SECONDS_AGO",
            "DAYS_FROM_NOW",
            "DAYS_AGO",
            "WEEKS_FROM_NOW",
            "WEEKS_AGO",
            "MONTHS_FROM_NOW",
            "MONTHS_AGO",
            "YEARS_FROM_NOW",
            "YEARS_AGO",
            "WEEKDAY",
            "NEXT_BUSINESS_DAY",
            "PREVIOUS_BUSINESS_DAY",
            "BUSINESS_DAYS_FROM_NOW",
            "BUSINESS_DAYS_AGO",
        ]));

        expect(relativeDate.properties.days).toEqual({ type: "INTEGER" });
        expect(relativeDate.properties.weeks).toEqual({ type: "INTEGER" });
        expect(relativeDate.properties.months).toEqual({ type: "INTEGER" });
        expect(relativeDate.properties.years).toEqual({ type: "INTEGER" });
        expect(relativeDate.properties.hours).toEqual({ type: "INTEGER" });
        expect(relativeDate.properties.minutes).toEqual({ type: "INTEGER" });
        expect(relativeDate.properties.seconds).toEqual({ type: "INTEGER" });
    });

    it("should include all properties in the expected order", () => {
        expect(NATURAL_LANGUAGE_SEARCH_SCHEMA.propertyOrdering).toEqual([
            "intent",
            "startAfter",
            "startBefore",
            "relativeDate",
            "includePastEvents",
            "includeFutureEvents",
            "timeOfDay",
            "timeRange",
        ]);
    });
});
