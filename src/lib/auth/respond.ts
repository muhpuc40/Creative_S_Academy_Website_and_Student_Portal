// Server only. Shared by the /api/auth/* route handlers.
import { startSession } from "./cookies";
import type { LaravelResponse } from "./laravel";
import type { AuthResult } from "@/types/auth";

/**
 * Turns a Laravel login / verify answer into what the browser gets:
 *  - token     -> stored in the httpOnly cookie, browser only sees { status: "signed_in" }
 *  - challenge -> { status: "otp", ... }            (send a code next)
 *  - 409       -> { status: "device_limit", ... }   (pick a device to sign out)
 *  - anything else is an error: Laravel's message (+ field errors) with its status code.
 */
export async function authResponse(res: LaravelResponse): Promise<Response> {
  const d = res.data;

  if (res.status === 200 && typeof d.token === "string") {
    await startSession(d.token);
    return json({ status: "signed_in" });
  }
  if (res.status === 200 && typeof d.challenge_id === "string") {
    return json({ status: "otp", challenge_id: d.challenge_id, options: Array.isArray(d.options) ? d.options : [] } as AuthResult);
  }
  if (res.status === 409 && Array.isArray(d.devices)) {
    return json({ status: "device_limit", limit: Number(d.limit) || 0, devices: d.devices } as AuthResult);
  }
  return errorResponse(res);
}

/** Laravel's message and field errors, with Laravel's status code. */
export function errorResponse(res: LaravelResponse): Response {
  const status = res.status >= 400 ? res.status : 500;
  const message = typeof res.data.message === "string" ? res.data.message : "Something went wrong. Please try again.";
  return Response.json({ message, errors: res.data.errors ?? undefined }, { status });
}

/**
 * Answer to "send me a code" (login and password reset). On success: where it went and when a new
 * one may be asked for. On "please wait" (429) the seconds left come back as retry_after, so the
 * form can block re-sending and count down live.
 */
export function codeSentResponse(res: LaravelResponse): Response {
  if (res.status !== 200) {
    const status = res.status >= 400 ? res.status : 500;
    const message = typeof res.data.message === "string" ? res.data.message : "Could not send the code. Please try again.";
    const retryAfter = Number(res.data.retry_after) || undefined;
    return Response.json({ message, retry_after: retryAfter }, { status });
  }
  const d = res.data;
  return Response.json({
    sent_to: d.sent_to,
    channel: d.channel,
    resend_after: Number(d.resend_after) || 60,
    debug_code: d.debug_code, // only present when Laravel runs locally with OTP_SHOW_CODE on
  });
}

function json(result: AuthResult): Response {
  return Response.json(result);
}

/** Reads a JSON body, keeping only the listed string fields (never forwards anything else). */
export async function readFields<K extends string>(request: Request, keys: readonly K[]): Promise<Record<K, string>> {
  const body: unknown = await request.json().catch(() => ({}));
  const source = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const out = {} as Record<K, string>;
  for (const key of keys) {
    const value = source[key];
    out[key] = typeof value === "string" || typeof value === "number" ? String(value).trim() : "";
  }
  return out;
}

/**
 * Blocks requests sent from other websites (a form on evil.com posting to /api/auth/logout).
 * Browsers always send Origin on POST from a page; it must be this site.
 */
export function fromOtherSite(request: Request): Response | null {
  const origin = request.headers.get("origin");
  if (!origin) return null;
  try {
    const host = new URL(origin).host;
    const allowed = [new URL(request.url).host, request.headers.get("host"), siteHost()];
    if (allowed.includes(host)) return null;
  } catch {
    // malformed Origin: treat as foreign
  }
  return Response.json({ message: "Forbidden." }, { status: 403 });
}

/** Public host from NEXT_PUBLIC_SITE_URL (behind Nginx the request host can differ). */
function siteHost(): string | null {
  try {
    return process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL).host : null;
  } catch {
    return null;
  }
}
