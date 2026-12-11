import { ApiError } from '@google/genai';

/**
 * Identifies transient Gemini API failures that should be exposed as
 * temporary AI-service unavailability.
 *
 * Deliberately excludes unrelated errors that merely contain a `status`
 * property.
 */
export function isTransientGeminiProviderError(error: unknown): boolean {
	return (
		error instanceof ApiError &&
		(error.status === 429 || (error.status >= 500 && error.status <= 599))
	);
}
