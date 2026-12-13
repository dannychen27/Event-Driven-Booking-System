import type { GeminiClient } from '../../../4. backend/src/types/ai/gemini/gemini.types';
import {
    GeminiEventSearchInterpreter,
} from "../../../4. backend/src/events/search/gemini-event-search-interpreter";
import {
    parseNaturalLanguageSearchPlan
} from "../../../4. backend/src/events/search/ParseNaturalLanguageSearchInterpreterHelpers";

type GenerateContent = GeminiClient['models']['generateContent'];

const createGenerateContentMock = () =>
    jest.fn<
        ReturnType<GenerateContent>,
        Parameters<GenerateContent>
    >();

describe("GeminiSearchInterpreter errors", () => {
    it("should reject invalid Gemini output", async () => {
        const generateContent = createGenerateContentMock().mockResolvedValue({
            text: '{"venueCategory":"coffee shop"}',
        });

        const interpreter = new GeminiEventSearchInterpreter(
            "test-api-key",
            { models: { generateContent } },
        );

        await expect(
            interpreter.interpret("Find coffee events"),
        ).rejects.toThrow(/unsupported natural-language search field/i);
    });

    it("should include the rejected relative date in validation errors", () => {
        const invalidPlan = {
            relativeDate: {
                kind: "WEEKDAY",
                weekday: "FRIDAY",
                occurrence: "THIS",
                days: 1,
            },
        };

        expect(() =>
            parseNaturalLanguageSearchPlan(JSON.stringify(invalidPlan)),
        ).toThrow(
            'Gemini returned an invalid search plan: Invalid fields in relative date range; relativeDate={"kind":"WEEKDAY","weekday":"FRIDAY","occurrence":"THIS","days":1}',
        );
    });

    it("should reject invalid JSON", () => {
        expect(() => parseNaturalLanguageSearchPlan("not JSON"))
            .toThrow("Gemini returned invalid JSON");
    });

    it('should reject Gemini output with reversed date boundaries', async () => {
        const generateContent = createGenerateContentMock().mockResolvedValue({
            text: JSON.stringify({
                startAfter: '2027-01-01T00:00:00-05:00',
                startBefore: '2026-12-01T00:00:00-05:00',
            }),
        });

        const interpreter = new GeminiEventSearchInterpreter(
            'test-api-key',
            { models: { generateContent } },
        );

        await expect(
            interpreter.interpret('Find technology meetups in December'),
        ).rejects.toThrow(/invalid search plan/i);
    });

    it("should propagate Gemini API failures", async () => {
        const generateContent = createGenerateContentMock().mockRejectedValue(
            new Error("Gemini unavailable"),
        );

        const interpreter = new GeminiEventSearchInterpreter(
            "test-api-key",
            { models: { generateContent } },
        );

        await expect(
            interpreter.interpret("Find coffee events"),
        ).rejects.toThrow("Gemini unavailable");
    });
});
