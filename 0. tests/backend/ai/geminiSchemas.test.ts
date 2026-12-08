import { NATURAL_LANGUAGE_SEARCH_SCHEMA } from "../../../4. backend/src/ai/gemini/gemini-schemas";

describe("NATURAL_LANGUAGE_SEARCH_SCHEMA", () => {
    it("should not require any top-level search properties", () => {
        expect(NATURAL_LANGUAGE_SEARCH_SCHEMA).not.toHaveProperty("required");
    });

    it("should expose past/future inclusion properties as optional booleans", () => {
        expect(NATURAL_LANGUAGE_SEARCH_SCHEMA.properties.includePastEvents)
            .toEqual({ type: "boolean" });

        expect(NATURAL_LANGUAGE_SEARCH_SCHEMA.properties.includeFutureEvents)
            .toEqual({ type: "boolean" });
    });

    it("should expose time-of-day as an optional array of enum values", () => {
        expect(NATURAL_LANGUAGE_SEARCH_SCHEMA.properties.timeOfDay).toEqual({
            type: "array",
            items: {
                type: "string",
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
            type: "object",
            properties: {
                startTime: { type: "string" },
                endTime: { type: "string" },
            },
            propertyOrdering: ["startTime", "endTime"],
        });
    });

    it("should preserve all supported relative-date kinds across the union", () => {
        const variants =
            NATURAL_LANGUAGE_SEARCH_SCHEMA.properties.relativeDate.anyOf;

        const kinds = variants.flatMap((variant) => variant.properties.kind.enum);

        expect(kinds).toEqual(expect.arrayContaining([
            "TODAY", "TOMORROW", "YESTERDAY",
            "THIS_WEEK", "NEXT_WEEK", "LAST_WEEK",
            "THIS_WEEKEND", "NEXT_WEEKEND", "WEEKEND",
            "THIS_MONTH", "NEXT_MONTH", "LAST_MONTH",
            "THIS_YEAR", "NEXT_YEAR", "LAST_YEAR",
            "THIS_DECADE", "NEXT_DECADE", "LAST_DECADE",
            "THIS_CENTURY", "NEXT_CENTURY", "LAST_CENTURY",
            "THIS_HOUR", "NEXT_HOUR", "LAST_HOUR", "RIGHT_NOW",
            "HOURS_FROM_NOW", "HOURS_AGO",
            "MINUTES_FROM_NOW", "MINUTES_AGO",
            "SECONDS_FROM_NOW", "SECONDS_AGO",
            "DAYS_FROM_NOW", "DAYS_AGO",
            "WEEKS_FROM_NOW", "WEEKS_AGO",
            "MONTHS_FROM_NOW", "MONTHS_AGO",
            "YEARS_FROM_NOW", "YEARS_AGO",
            "WEEKDAY",
            "NEXT_BUSINESS_DAY", "PREVIOUS_BUSINESS_DAY",
            "BUSINESS_DAYS_FROM_NOW", "BUSINESS_DAYS_AGO",
        ]));

        expect(kinds).toHaveLength(44);
        expect(variants).toHaveLength(9);
    });

    it("should require only the matching numeric field for numeric variants", () => {
        const variants =
            NATURAL_LANGUAGE_SEARCH_SCHEMA.properties.relativeDate.anyOf;

        const numericCases = [
            ["HOURS_FROM_NOW", "HOURS_AGO", "hours"],
            ["MINUTES_FROM_NOW", "MINUTES_AGO", "minutes"],
            ["SECONDS_FROM_NOW", "SECONDS_AGO", "seconds"],
            ["DAYS_FROM_NOW", "DAYS_AGO", "BUSINESS_DAYS_FROM_NOW", "BUSINESS_DAYS_AGO", "days"],
            ["WEEKS_FROM_NOW", "WEEKS_AGO", "weeks"],
            ["MONTHS_FROM_NOW", "MONTHS_AGO", "months"],
            ["YEARS_FROM_NOW", "YEARS_AGO", "years"],
        ];

        for (const testCase of numericCases) {
            const field = testCase[testCase.length - 1];
            const expectedKinds = testCase.slice(0, -1);
            const variant = variants.find((item) =>
                item.properties.kind.enum.includes(expectedKinds[0])
            );

            if (!variant) {
                throw new Error(`Missing schema variant for ${expectedKinds[0]}`);
            }

            expect(variant).toHaveProperty(`properties.${field}`, {
                type: "integer",
            });
            expect(variant.required).toEqual(["kind", field]);
            expect(variant.additionalProperties).toBe(false);
            expect(variant.properties.kind.enum).toEqual(expectedKinds);
        }
    });

    it("should require weekday and occurrence without allowing numeric offset fields", () => {
        const variants =
            NATURAL_LANGUAGE_SEARCH_SCHEMA.properties.relativeDate.anyOf;
        const weekday = variants.find((variant) =>
            variant.properties.kind.enum.includes("WEEKDAY")
        );

        if (!weekday) {
            throw new Error("Missing WEEKDAY schema variant");
        }

        expect(weekday.properties).toEqual({
            kind: { type: "string", enum: ["WEEKDAY"] },
            weekday: {
                type: "string",
                enum: [
                    "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY",
                    "FRIDAY", "SATURDAY", "SUNDAY",
                ],
            },
            occurrence: {
                type: "string",
                description:
                    'THIS for "this [weekday]", NEXT for "next [weekday]", LAST for "last [weekday]".',
                enum: ["THIS", "NEXT", "LAST"],
            },
        });
        expect(weekday.required).toEqual(["kind", "weekday", "occurrence"]);
        expect(weekday.additionalProperties).toBe(false);
    });

    it("should disallow unrecognized fields inside every relative-date variant", () => {
        const variants =
            NATURAL_LANGUAGE_SEARCH_SCHEMA.properties.relativeDate.anyOf;

        for (const variant of variants) {
            expect(variant.additionalProperties).toBe(false);
        }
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
