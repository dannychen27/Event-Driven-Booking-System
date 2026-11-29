export function validateProductionApiBaseUrl(
  configuredUrl: string | undefined,
  mode: string,
): void {
  if (mode !== 'production') {
    return;
  }

  const apiBaseUrl = configuredUrl?.trim();

  if (!apiBaseUrl) {
    throw new Error(
      'VITE_API_BASE_URL must be configured for production builds.',
    );
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(apiBaseUrl);
  } catch {
    throw new Error(
      'VITE_API_BASE_URL must be an absolute HTTPS URL in production.',
    );
  }

  if (parsedUrl.protocol !== 'https:') {
    throw new Error(
      'VITE_API_BASE_URL must be an absolute HTTPS URL in production.',
    );
  }
}
