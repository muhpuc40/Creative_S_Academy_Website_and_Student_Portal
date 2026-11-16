import { cookies } from "next/headers";
import { endSession, TOKEN_COOKIE } from "@/lib/auth/cookies";
import { studentApi } from "@/lib/auth/laravel";
import { fromOtherSite } from "@/lib/auth/respond";

/**
 * POST /api/auth/logout
 * Ends the token on Laravel, then clears the cookies. The device stays known, so the next
 * login from this browser needs only the password.
 */
export async function POST(request: Request) {
  const blocked = fromOtherSite(request);
  if (blocked) return blocked;

  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (token) await studentApi("/logout", { token, from: request }); // even if Laravel is down, sign out here

  await endSession();
  return Response.json({ ok: true });
}
