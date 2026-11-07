// Tiny fetch wrapper for the Laravel API (works on the server and in the browser).
// It never throws: on any error it returns null, so each section can fall
// back to its default design instead of breaking the whole page.

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000").replace(/\/+$/, "");

/**
 * Cache lifetime for a failed API answer (use it with cacheLife() in a "use cache" loader):
 * the empty result is refreshed after ~10 seconds, so a short Laravel hiccup does not leave
 * the site empty for minutes. (stale >= 30s and expire >= 5min keep prerendered pages valid.)
 */
export const RETRY_SOON = { stale: 30, revalidate: 10, expire: 300 };

type GetOptions = {
  query?: Record<string, string | number | undefined | null>;
  timeoutMs?: number;
  /** Lets the caller cancel the request (e.g. search-as-you-type). */
  signal?: AbortSignal;
};

export async function apiGet<T>(path: string, options: GetOptions = {}): Promise<T | null> {
  const url = new URL(`${API_URL}/api/v1${path}`);
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value));
  }

  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: options.signal
        ? AbortSignal.any([options.signal, AbortSignal.timeout(options.timeoutMs ?? 8000)])
        : AbortSignal.timeout(options.timeoutMs ?? 8000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
