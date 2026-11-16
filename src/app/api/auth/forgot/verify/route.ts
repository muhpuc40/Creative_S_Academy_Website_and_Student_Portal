import { keepResetToken } from "@/lib/auth/cookies";
import { studentApi } from "@/lib/auth/laravel";
import { errorResponse, fromOtherSite, readFields } from "@/lib/auth/respond";

/**
 * POST /api/auth/forgot/verify   {challenge_id, code}
 * The right code gives a one-time reset token; it goes into an httpOnly cookie for the next step.
 */
export async function POST(request: Request) {
  const blocked = fromOtherSite(request);
  if (blocked) return blocked;

  const { challenge_id, code } = await readFields(request, ["challenge_id", "code"]);
  const res = await studentApi("/password/reset/verify-code", { from: request, body: { challenge_id, code } });
  if (res.status !== 200 || typeof res.data.reset_token !== "string") return errorResponse(res);

  await keepResetToken(res.data.reset_token, Number(res.data.expires_in) || 600);
  return Response.json({ ok: true });
}
