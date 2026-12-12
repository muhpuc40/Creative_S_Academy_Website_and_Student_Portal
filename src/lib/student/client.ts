// Browser side of buying and paying: talks only to this site's /api/student/* route handlers.
import { readResult, type PostResult } from "@/lib/auth/client";

/**
 * POST /api/student/{path} with JSON.
 * If the session has ended, the student is sent to log in and comes back to this page afterwards.
 */
export function postStudent<T>(path: string, body: Record<string, unknown>): Promise<PostResult<T>> {
  return sendStudent<T>(path, "POST", body);
}

/** POST or PUT /api/student/{path}: a JSON object goes as JSON, FormData as multipart (same session handling). */
export async function sendStudent<T>(path: string, method: "POST" | "PUT", body: Record<string, unknown> | FormData): Promise<PostResult<T>> {
  let result: PostResult<T>;
  try {
    const res = await fetch(`/api/student/${path}`, {
      method,
      headers: body instanceof FormData ? { Accept: "application/json" } : { "Content-Type": "application/json", Accept: "application/json" },
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
    result = await readResult<T>(res);
  } catch {
    return { ok: false, status: 0, message: "No internet connection. Please try again.", errors: {} };
  }

  if (!result.ok && result.status === 401) {
    const here = window.location.pathname + window.location.search;
    // a route handler (clears the cookies), not a page: it needs a real navigation
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/api/auth/expired?next=${encodeURIComponent(here)}`);
  }
  return result;
}

/** GET /api/student/{path} (same session handling as postStudent). */
export async function getStudent<T>(path: string): Promise<PostResult<T>> {
  let result: PostResult<T>;
  try {
    const res = await fetch(`/api/student/${path}`, { headers: { Accept: "application/json" }, cache: "no-store" });
    result = await readResult<T>(res);
  } catch {
    return { ok: false, status: 0, message: "No internet connection. Please try again.", errors: {} };
  }

  if (!result.ok && result.status === 401) {
    const here = window.location.pathname + window.location.search;
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/api/auth/expired?next=${encodeURIComponent(here)}`);
  }
  return result;
}

/** Laravel's first field error under a key or any of its sub-keys ("items" also matches "items.0.batch_id"). */
export function fieldError(errors: Record<string, string>, key: string): string | undefined {
  return errors[key] ?? Object.entries(errors).find(([field]) => field.startsWith(`${key}.`))?.[1];
}
