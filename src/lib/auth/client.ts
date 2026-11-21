// Browser side of login / sign-up: talks only to this site's /api/auth/* route handlers.

export type FieldErrors = Record<string, string>;

export type PostResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; message: string; errors: FieldErrors; retryAfter?: number };

export async function postAuth<T>(path: string, body: Record<string, unknown> = {}): Promise<PostResult<T>> {
  try {
    const res = await fetch(`/api/auth/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    });
    return await readResult<T>(res);
  } catch {
    return { ok: false, status: 0, message: "No internet connection. Please try again.", errors: {} };
  }
}

/** A route handler's answer as a PostResult (shared with lib/student/client.ts). */
export async function readResult<T>(res: Response): Promise<PostResult<T>> {
  const data = await res.json().catch(() => ({}));
  if (res.ok) return { ok: true, data: data as T };

  // Laravel 422: { errors: { email: ["The email has already been taken."] } } -> { email: "..." }
  const errors: FieldErrors = {};
  for (const [field, messages] of Object.entries((data.errors ?? {}) as Record<string, string[]>)) {
    if (Array.isArray(messages) && messages[0]) errors[field] = messages[0];
  }
  return {
    ok: false,
    status: res.status,
    message: typeof data.message === "string" ? data.message : "Something went wrong. Please try again.",
    errors,
    retryAfter: typeof data.retry_after === "number" ? data.retry_after : undefined,
  };
}

/** Where to go after signing in: a safe same-site ?next=..., otherwise the dashboard. */
export function nextUrl(): string {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}
