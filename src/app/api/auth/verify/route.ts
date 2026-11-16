import { studentApi } from "@/lib/auth/laravel";
import { authResponse, fromOtherSite, readFields } from "@/lib/auth/respond";

/** POST /api/auth/verify   {challenge_id, code}  -> signs in (and creates the account on sign-up). */
export async function POST(request: Request) {
  const blocked = fromOtherSite(request);
  if (blocked) return blocked;

  const { challenge_id, code } = await readFields(request, ["challenge_id", "code"]);
  const res = await studentApi("/login/verify", { from: request, body: { challenge_id, code } });

  return authResponse(res);
}
