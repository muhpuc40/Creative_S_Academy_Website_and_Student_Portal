import { studentApi } from "@/lib/auth/laravel";
import { codeSentResponse, fromOtherSite, readFields } from "@/lib/auth/respond";

/** POST /api/auth/forgot/send-code   {challenge_id, channel} */
export async function POST(request: Request) {
  const blocked = fromOtherSite(request);
  if (blocked) return blocked;

  const { challenge_id, channel } = await readFields(request, ["challenge_id", "channel"]);
  return codeSentResponse(await studentApi("/password/reset/send-code", { from: request, body: { challenge_id, channel } }));
}
