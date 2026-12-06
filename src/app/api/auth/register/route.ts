import { cookies } from "next/headers";
import { deviceId, VISITOR_COOKIE } from "@/lib/auth/cookies";
import { describeDevice, normalizePhone, studentApi } from "@/lib/auth/laravel";
import { authResponse, fromOtherSite, readFields } from "@/lib/auth/respond";

/**
 * POST /api/auth/register   {name, email, phone, password}
 * Nothing is saved yet: Laravel replies with a challenge, and the account is created only
 * after the emailed / texted code is verified.
 */
export async function POST(request: Request) {
  const blocked = fromOtherSite(request);
  if (blocked) return blocked;

  const { name, email, phone, password } = await readFields(request, ["name", "email", "phone", "password"]);
  // came through an affiliate link (?ref=CODE): the new student belongs to that affiliate
  const visitorToken = (await cookies()).get(VISITOR_COOKIE)?.value;

  const res = await studentApi("/register", {
    from: request,
    body: {
      name,
      email,
      phone: normalizePhone(phone),
      password,
      device_id: await deviceId(),
      ...describeDevice(request.headers.get("user-agent")),
      visitor_token: visitorToken || undefined,
    },
  });

  return authResponse(res);
}
