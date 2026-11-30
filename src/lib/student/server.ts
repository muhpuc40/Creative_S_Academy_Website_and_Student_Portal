// Server only (next/headers): the signed-in student's own data, for the dashboard and checkout.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { fromOtherSite } from "@/lib/auth/respond";
import { TOKEN_COOKIE } from "@/lib/auth/cookies";
import { studentApi, type LaravelResponse } from "@/lib/auth/laravel";

/**
 * GET /api/v1/student{path} with the student's token, for server components.
 * Reads cookies, so call it inside a <Suspense> boundary.
 *  - no token / Laravel says 401 or 403 -> signed out (back to /login)
 *  - anything else comes back as is: check `status` (404 = not theirs / not found, 503 = API down)
 */
export async function studentGet(path: string): Promise<LaravelResponse> {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) redirect("/login");

  const res = await studentApi(path, { method: "GET", token });
  if (res.status === 401 || res.status === 403) redirect("/api/auth/expired");
  return res;
}

/**
 * For the /api/student/* route handlers: sends the student's request on to Laravel with their token
 * and passes Laravel's answer (data, or message + field errors) straight back to the browser.
 * A missing or rejected token answers 401 { expired: true }, so the page can send them to log in.
 * POST with a body by default; pass { method: "GET" } to read.
 */
export async function forwardToLaravel(
  request: Request,
  path: string,
  payload: { body?: Record<string, unknown>; method?: "GET" | "POST" } = {},
): Promise<Response> {
  const blocked = fromOtherSite(request);
  if (blocked) return blocked;

  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  const res = token ? await studentApi(path, { ...payload, token, from: request }) : null;
  if (!res || res.status === 401 || res.status === 403) {
    return Response.json({ message: "Your session has ended. Please log in again.", expired: true }, { status: 401 });
  }

  return Response.json(res.data, { status: res.status });
}
