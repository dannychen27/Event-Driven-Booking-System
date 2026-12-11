import { ApiError } from '@google/genai';
import { isTransientGeminiProviderError } from '../../../4. backend/src/ai/gemini/gemini-provider-error.helper';

describe('isTransientGeminiProviderError', () => {
  it.each([429, 500, 502, 503, 504, 599])(
    'classifies Gemini provider status %i as transient',
    (status) => {
      const error = new ApiError({
        message: 'Gemini provider error',
        status,
      });

      expect(isTransientGeminiProviderError(error)).toBe(true);
    },
  );

  it.each([400, 401, 403, 404])(
    'does not classify Gemini provider status %i as transient',
    (status) => {
      const error = new ApiError({
        message: 'Gemini request error',
        status,
      });

      expect(isTransientGeminiProviderError(error)).toBe(false);
    },
  );

  it('does not classify ordinary errors as Gemini provider errors', () => {
    expect(
      isTransientGeminiProviderError(
        new Error('Database connection failed'),
      ),
    ).toBe(false);
  });

  it('does not classify ordinary errors with a status property', () => {
    const error = Object.assign(new Error('Unrelated failure'), {
      status: 503,
    });

    expect(isTransientGeminiProviderError(error)).toBe(false);
  });

  it('does not classify plain objects with a status property', () => {
    expect(
      isTransientGeminiProviderError({
        status: 429,
        message: 'Unrelated failure',
      }),
    ).toBe(false);
  });

  it('does not classify null or undefined', () => {
    expect(isTransientGeminiProviderError(null)).toBe(false);
    expect(isTransientGeminiProviderError(undefined)).toBe(false);
  });
});
