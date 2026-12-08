import { NaturalLanguageSearchPlan } from '../../types/search/natural-language-search.types';
import { parseGeminiJsonResponse } from '../../ai/gemini/gemini-response-helpers';
import { validateNaturalLanguageSearchPlan } from '../../search/natural-language-search';
import { InvalidGeminiSearchPlanError } from './InvalidGeminiSearchPlanError';

export function parseNaturalLanguageSearchPlan(
  response: string,
): NaturalLanguageSearchPlan {
  let parsed: unknown;

  try {
    parsed = parseGeminiJsonResponse(response, 'Gemini returned invalid JSON');

    return validateNaturalLanguageSearchPlan(parsed);
  } catch (error: unknown) {
    const reason =
      error instanceof Error ? error.message : 'Unknown validation error';

    const relativeDate =
      typeof parsed === 'object' && parsed !== null && 'relativeDate' in parsed
        ? (parsed as { relativeDate?: unknown }).relativeDate
        : undefined;

    const diagnostic =
      relativeDate === undefined
        ? ''
        : `; relativeDate=${JSON.stringify(relativeDate)}`;

    throw new InvalidGeminiSearchPlanError(
      `Gemini returned an invalid search plan: ${reason}${diagnostic}`,
    );
  }
}
