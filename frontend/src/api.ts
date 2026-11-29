import type { HealthResponse } from '@nai/shared';

/** Same-origin fetch to the backend (Caddy or the Vite proxy forwards /api). */
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    credentials: 'include',
    ...init,
    // Only JSON string bodies get the header: Fastify rejects it on an empty body (e.g. DELETE).
    headers: {
      ...(typeof init?.body === 'string' && { 'Content-Type': 'application/json' }),
      ...init?.headers,
    },
  });
  if (!res.ok) throw new Error(`${init?.method ?? 'GET'} /api${path} failed: ${res.status}`);
  return res.json() as Promise<T>;
}

export const getHealth = () => api<HealthResponse>('/health');
