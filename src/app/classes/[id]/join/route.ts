import { cookies } from "next/headers";
import { TOKEN_COOKIE } from "@/lib/auth/cookies";
import { studentApi } from "@/lib/auth/laravel";
import { routes } from "@/config/site";

/**
 * GET /classes/{id}/join - the live class Join button links here.
 * Laravel checks the student may join now and records their attendance, then this sends the
 * browser on to the meeting (Zoom / Meet). The meeting link itself is never shown on the page.
 *  - not logged in        -> /login, then back here
 *  - token rejected       -> /api/auth/expired (clears it), then /login, then back here
 *  - can't join right now -> the dashboard, with the reason (and when joining opens)
 */
export async function GET(request: Request, ctx: RouteContext<"/classes/[id]/join">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return redirect(routes.dashboard);

  const self = routes.classJoin(Number(id));
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) return redirect(`${routes.login}?next=${encodeURIComponent(self)}`);

  const res = await studentApi(`/classes/${id}/join`, { method: "POST", token, from: request });
  if (res.status === 401 || res.status === 403) {
    return redirect(`/api/auth/expired?next=${encodeURIComponent(self)}`);
  }

  const url = typeof res.data.url === "string" ? res.data.url : "";
  if (res.status === 200 && /^https?:\/\//i.test(url)) {
    return redirect(url);
  }

  const notice = new URLSearchParams({ join: typeof res.data.reason === "string" ? res.data.reason : "error" });
  if (typeof res.data.opens_at === "string") notice.set("opens", res.data.opens_at);
  return redirect(`${routes.dashboard}?${notice}`);
}

/** 303 with a relative (or the meeting's absolute) Location: correct behind Nginx too. */
function redirect(location: string): Response {
  return new Response(null, { status: 303, headers: { Location: location, "Cache-Control": "no-store" } });
}
