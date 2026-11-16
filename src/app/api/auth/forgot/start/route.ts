import { normalizeLogin, studentApi } from "@/lib/auth/laravel";
import { errorResponse, fromOtherSite, readFields } from "@/lib/auth/respond";

/**
 * POST /api/auth/forgot/start   {login}  (email or phone)
 * Laravel only offers the channel the student verified at sign-up; an unknown account gets no options.
 */
export async function POST(request: Request) {
  const blocked = fromOtherSite(request);
  if (blocked) return blocked;

  const { login } = await readFields(request, ["login"]);
  const res = await studentApi("/password/reset/start", { from: request, body: { login: normalizeLogin(login) } });
  if (res.status !== 200) return errorResponse(res);

  return Response.json({
    challenge_id: res.data.challenge_id,
    options: Array.isArray(res.data.options) ? res.data.options : [],
  });
}
