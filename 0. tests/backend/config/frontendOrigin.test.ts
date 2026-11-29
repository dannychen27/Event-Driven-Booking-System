import { resolveFrontendOrigin } from '../../../4. backend/src/config/frontend-origin';

describe('resolveFrontendOrigin', () => {
  it('should use the localhost default outside production', () => {
    expect(resolveFrontendOrigin(undefined, 'development')).toBe(
      'http://localhost:5173',
    );
  });

  it('should use an explicitly configured development origin', () => {
    expect(
      resolveFrontendOrigin('http://localhost:3001', 'development'),
    ).toBe('http://localhost:3001');
  });

  it('should reject a missing production origin', () => {
    expect(() => resolveFrontendOrigin(undefined, 'production')).toThrow(
      'FRONTEND_ORIGIN must be explicitly configured in production.',
    );
  });

  it('should reject a blank production origin', () => {
    expect(() => resolveFrontendOrigin('   ', 'production')).toThrow(
      'FRONTEND_ORIGIN must be explicitly configured in production.',
    );
  });

  it('should reject wildcard origins', () => {
    expect(() => resolveFrontendOrigin('*', 'development')).toThrow(
      'Wildcard CORS is not permitted.',
    );
  });

  it.each([
    'not-a-url',
    'ftp://example.com',
    'https://example.com/path',
    'https://example.com?query=value',
    'https://user:password@example.com',
  ])('should reject an invalid origin: %s', (origin) => {
    expect(() => resolveFrontendOrigin(origin, 'development')).toThrow(
      'FRONTEND_ORIGIN must be a valid HTTP(S) origin.',
    );
  });

  it('should reject HTTP origins in production', () => {
    expect(() =>
      resolveFrontendOrigin('http://example.com', 'production'),
    ).toThrow('FRONTEND_ORIGIN must use HTTPS in production.');
  });

  it('should accept an HTTPS origin in production', () => {
    expect(
      resolveFrontendOrigin('https://example.com', 'production'),
    ).toBe('https://example.com');
  });
});
