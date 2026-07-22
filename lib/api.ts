// Centralised API client for Next.js → Laravel communication.
// All requests go server-side (no NEXT_PUBLIC token exposure).
// Cookie forwarding is handled by Next.js API proxy routes.

const API_BASE = process.env.LARAVEL_API_URL || 'http://localhost:8000';

export async function apiFetch(
  path: string,
  options: RequestInit = {},
  cookieHeader?: string
): Promise<Response> {
  const url = `${API_BASE}${path}`;

  const headers: Record<string, string> = {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (cookieHeader) {
    headers['Cookie'] = cookieHeader;
  }

  return fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });
}

// Client-side fetcher (used in browser — hits Next.js proxy, NOT Laravel directly)
export async function clientFetch(path: string, options: RequestInit = {}): Promise<Response> {
  return fetch(path, {
    ...options,
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    },
    credentials: 'include',
  });
}
