import { describe, expect, it } from 'vitest';
import { validateProductionApiBaseUrl } from '../../../3. frontend/config/api-base-url-validation';

describe('validateProductionApiBaseUrl', () => {
  it('should allow an unset API URL outside production', () => {
    expect(() =>
      validateProductionApiBaseUrl(undefined, 'development'),
    ).not.toThrow();
  });

  it('should allow an unset API URL in test mode', () => {
    expect(() =>
      validateProductionApiBaseUrl(undefined, 'test'),
    ).not.toThrow();
  });

  it('should reject a missing production API URL', () => {
    expect(() =>
      validateProductionApiBaseUrl(undefined, 'production'),
    ).toThrow(
      'VITE_API_BASE_URL must be configured for production builds.',
    );
  });

  it('should reject a blank production API URL', () => {
    expect(() =>
      validateProductionApiBaseUrl('   ', 'production'),
    ).toThrow(
      'VITE_API_BASE_URL must be configured for production builds.',
    );
  });

  it('should reject a malformed production API URL', () => {
    expect(() =>
      validateProductionApiBaseUrl('not-a-url', 'production'),
    ).toThrow(
      'VITE_API_BASE_URL must be an absolute HTTPS URL in production.',
    );
  });

  it('should reject HTTP in production', () => {
    expect(() =>
      validateProductionApiBaseUrl('http://api.example.com', 'production'),
    ).toThrow(
      'VITE_API_BASE_URL must be an absolute HTTPS URL in production.',
    );
  });

  it('should accept an absolute HTTPS production API URL', () => {
    expect(() =>
      validateProductionApiBaseUrl(
        'https://api.example.com',
        'production',
      ),
    ).not.toThrow();
  });
});
