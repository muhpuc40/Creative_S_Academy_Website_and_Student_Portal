import { deviceId } from "@/lib/auth/cookies";
import { describeDevice, normalizeLogin, studentApi } from "@/lib/auth/laravel";
import { authResponse, fromOtherSite, readFields } from "@/lib/auth/respond";

/**
 * POST /api/auth/login   {login, password, revoke_device_id?}
 * A device that signed in before gets in straight away; a new one gets { status: "otp" }.
 */
export async function POST(request: Request) {
  const blocked = fromOtherSite(request);
  if (blocked) return blocked;

  const { login, password, revoke_device_id } = await readFields(request, ["login", "password", "revoke_device_id"]);

  const res = await studentApi("/login", {
    from: request,
    body: {
      login: normalizeLogin(login),
      password,
      device_id: await deviceId(),
      ...describeDevice(request.headers.get("user-agent")),
      revoke_device_id: revoke_device_id ? Number(revoke_device_id) : undefined,
    },
  });

  return authResponse(res);
}
