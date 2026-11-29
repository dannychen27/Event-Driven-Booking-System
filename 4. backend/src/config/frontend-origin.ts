export function resolveFrontendOrigin(
  configuredOrigin = process.env.FRONTEND_ORIGIN,
  nodeEnv = process.env.NODE_ENV,
): string {
  const origin = configuredOrigin?.trim();

  if (!origin) {
    if (nodeEnv === 'production') {
      throw new Error(
        'FRONTEND_ORIGIN must be explicitly configured in production.',
      );
    }

    return 'http://localhost:5173';
  }

  if (origin === '*') {
    throw new Error(
      'FRONTEND_ORIGIN must specify an explicit origin. Wildcard CORS is not permitted.',
    );
  }

  let parsedOrigin: URL;

  try {
    parsedOrigin = new URL(origin);
  } catch {
    throw new Error('FRONTEND_ORIGIN must be a valid HTTP(S) origin.');
  }

  if (
    !['http:', 'https:'].includes(parsedOrigin.protocol) ||
    parsedOrigin.origin !== origin ||
    parsedOrigin.username ||
    parsedOrigin.password
  ) {
    throw new Error('FRONTEND_ORIGIN must be a valid HTTP(S) origin.');
  }

  if (nodeEnv === 'production' && parsedOrigin.protocol !== 'https:') {
    throw new Error('FRONTEND_ORIGIN must use HTTPS in production.');
  }

  return origin;
}
