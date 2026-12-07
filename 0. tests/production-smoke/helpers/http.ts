const DEFAULT_BASE_URL =
  "https://event-booking-backend-ecxz.onrender.com";

const REQUEST_TIMEOUT_MS = 20_000;

export interface HttpResponse<T = unknown> {
  status: number;
  body: T;
}

function getBaseUrl(): URL {
  if (process.env.RUN_PRODUCTION_SMOKE !== "true") {
    throw new Error(
      "Smoke tests are disabled. Set RUN_PRODUCTION_SMOKE=true to opt in.",
    );
  }

  const baseUrl = new URL(
    process.env.SMOKE_TEST_BASE_URL ?? DEFAULT_BASE_URL,
  );

  const isLocal =
    baseUrl.hostname === "localhost" ||
    baseUrl.hostname === "127.0.0.1";

  if (baseUrl.protocol !== "https:" && !(isLocal && baseUrl.protocol === "http:")) {
    throw new Error("Smoke-test base URL must use HTTPS, except for localhost.");
  }

  if (baseUrl.username || baseUrl.password) {
    throw new Error("Smoke-test base URL must not contain credentials.");
  }

  if (
    baseUrl.pathname !== "/" ||
    baseUrl.search ||
    baseUrl.hash
  ) {
    throw new Error(
      "Smoke-test base URL must contain only an origin, without a path, query, or fragment.",
    );
  }

  return baseUrl;
}

export async function getJson<T = unknown>(
  path: string,
): Promise<HttpResponse<T>> {
  if (!path.startsWith("/")) {
    throw new Error(`Expected an absolute API path beginning with '/': ${path}`);
  }

  const baseUrl = getBaseUrl();
  const url = new URL(path.slice(1), baseUrl.toString().replace(/\/?$/, "/"));

  if (url.origin !== baseUrl.origin) {
    throw new Error("Smoke-test request cannot leave the configured API origin.");
  }

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  const rawBody = await response.text();

  let body: T;

  try {
    body = rawBody ? (JSON.parse(rawBody) as T) : (null as T);
  } catch {
    throw new Error(
      `Expected JSON from ${path}; received HTTP ${response.status}: ${rawBody.slice(0, 200)}`,
    );
  }

  return {
    status: response.status,
    body,
  };
}
