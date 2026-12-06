// Server only (next/headers + node:crypto): never import this from a "use client" file.
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Login cookies. Set and cleared only in the /api/auth/* route handlers.
 *
 *  csa_token   Sanctum token, httpOnly: browser JavaScript can never read it.
 *  csa_device  This browser's device id, httpOnly. Sent with every login, so a device that
 *              signed in before skips the OTP step, and the device limit works.
 *  csa_auth    "1" while signed in, readable by JavaScript. Holds no secret: it only lets the
 *              navbar show "Dashboard" instead of "Login".
 *  csa_visitor Affiliate link visitor id from Laravel, httpOnly, kept for the program's cookie_days.
 *              Set by /api/ref/[code], sent with sign-up so the new student belongs to that affiliate.
 */
export const TOKEN_COOKIE = "csa_token";
const DEVICE_COOKIE = "csa_device";
const HINT_COOKIE = "csa_auth";
export const VISITOR_COOKIE = "csa_visitor";

const DAY = 60 * 60 * 24;
const TOKEN_MAX_AGE = 30 * DAY; // same as Laravel sanctum.expiration (43200 minutes)
const DEVICE_MAX_AGE = 5 * 365 * DAY;

const base = { sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" } as const;

/** This browser's device id; a new random one the first time. */
export async function deviceId(): Promise<string> {
  const jar = await cookies();
  const existing = jar.get(DEVICE_COOKIE)?.value;
  if (existing && /^[a-f0-9]{64}$/.test(existing)) return existing;

  const id = randomBytes(32).toString("hex");
  jar.set(DEVICE_COOKIE, id, { ...base, httpOnly: true, maxAge: DEVICE_MAX_AGE });
  return id;
}

export async function startSession(token: string): Promise<void> {
  const jar = await cookies();
  jar.set(TOKEN_COOKIE, token, { ...base, httpOnly: true, maxAge: TOKEN_MAX_AGE });
  jar.set(HINT_COOKIE, "1", { ...base, httpOnly: false, maxAge: TOKEN_MAX_AGE });
}

/**
 * Password reset: after the code is verified Laravel gives a one-time reset token (valid ~10 min).
 * It is kept in a short-lived httpOnly cookie for the "set new password" step, never in JavaScript.
 */
const RESET_COOKIE = "csa_reset";

export async function keepResetToken(token: string, seconds: number): Promise<void> {
  (await cookies()).set(RESET_COOKIE, token, { ...base, httpOnly: true, maxAge: Math.max(60, seconds) });
}

export async function resetToken(): Promise<string> {
  return (await cookies()).get(RESET_COOKIE)?.value ?? "";
}

export async function forgetResetToken(): Promise<void> {
  (await cookies()).delete(RESET_COOKIE);
}

/** Signs this browser out. The device cookie stays, so this device is still known next time. */
export async function endSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(TOKEN_COOKIE);
  jar.delete(HINT_COOKIE);
}

/** Remembers the affiliate link visitor (see csa_visitor above). */
export async function keepVisitor(token: string, days: number): Promise<void> {
  (await cookies()).set(VISITOR_COOKIE, token, { ...base, httpOnly: true, maxAge: Math.max(1, days) * DAY });
}
