// The one place that talks to the backend. Every request sends cookies (credentials: 'include').
// Tokens are httpOnly cookies, so this file never reads or stores a token.

export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function rawRequest(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    credentials: 'include',
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(
      res.status,
      json?.error?.code ?? 'ERROR',
      json?.error?.message ?? 'Something went wrong',
      json?.error?.details,
    );
  }
  return json.data;
}

// Only one refresh runs at a time, even if many requests fail together.
let refreshing = null;
export function refreshSession() {
  refreshing ??= rawRequest('/auth/refresh', { method: 'POST' }).finally(() => {
    refreshing = null;
  });
  return refreshing;
}

// Normal API call. If the access token expired (401), refresh once and retry.
export async function api(path, options) {
  try {
    return await rawRequest(path, options);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401 && !path.startsWith('/auth/')) {
      await refreshSession();
      return rawRequest(path, options);
    }
    throw err;
  }
}
