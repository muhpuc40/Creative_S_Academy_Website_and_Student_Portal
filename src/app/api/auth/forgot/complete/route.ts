import { forgetResetToken, resetToken } from "@/lib/auth/cookies";
import { studentApi } from "@/lib/auth/laravel";
import { errorResponse, fromOtherSite, readFields } from "@/lib/auth/respond";

/**
 * POST /api/auth/forgot/complete   {challenge_id, password, password_confirmation}
 * Sets the new password. Laravel signs the account out everywhere, so the student logs in again.
 */
export async function POST(request: Request) {
  const blocked = fromOtherSite(request);
  if (blocked) return blocked;

  const { challenge_id, password, password_confirmation } = await readFields(request, ["challenge_id", "password", "password_confirmation"]);
  const token = await resetToken();
  if (!token) return Response.json({ message: "Your reset session has expired. Please start again." }, { status: 422 });

  const res = await studentApi("/password/reset/complete", {
    from: request,
    body: { challenge_id, reset_token: token, password, password_confirmation },
  });
  if (res.status !== 200) return errorResponse(res);

  await forgetResetToken();
  return Response.json({ ok: true });
}
