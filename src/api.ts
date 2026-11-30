import type { Card } from './types';

/**
 * Address of the portal API, no trailing slash.
 * Empty = same address as this app (the dev server proxies /api to the portal).
 * Production builds read it from .env.production.
 */
const API_URL = ((import.meta.env.VITE_API_URL as string | undefined) ?? '').replace(/\/+$/, '');

export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** The one call this app makes: a member's card. 404 = no such card. */
export async function fetchCard(id: string, signal?: AbortSignal): Promise<Card> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/public/cards/${encodeURIComponent(id)}`, { signal });
  } catch (err) {
    if (signal?.aborted) throw err;
    throw new ApiError('Cannot reach the server. Check your connection and try again.', 0);
  }

  const data = (await res.json().catch(() => null)) as { card?: Card; error?: { message?: string } } | null;
  if (!res.ok || !data?.card) {
    throw new ApiError(data?.error?.message ?? `Request failed (${res.status})`, res.status);
  }
  return data.card;
}
