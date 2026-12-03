import { cookies } from "next/headers";
import { TOKEN_COOKIE } from "@/lib/auth/cookies";
import { studentApi } from "@/lib/auth/laravel";
import { routes } from "@/config/site";

/**
 * GET /resources/{itemId}/open - a course resource's Open button links here (in a new tab).
 * Laravel checks the student may open it now and counts it as done, then this sends the browser on
 * to the file (a signed link, valid 2 hours) or the external page. The link itself is never on the page.
 *  - not logged in   -> /login, then back here
 *  - token rejected  -> /api/auth/expired (clears it), then /login, then back here
 *  - can't open now  -> a short page saying why
 */
export async function GET(request: Request, ctx: RouteContext<"/resources/[itemId]/open">) {
  const { itemId } = await ctx.params;
  if (!/^\d+$/.test(itemId)) return message("We couldn't find that resource.");

  const self = routes.resourceOpen(Number(itemId));
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) return redirect(`${routes.login}?next=${encodeURIComponent(self)}`);

  const res = await studentApi(`/items/${itemId}/resource`, { method: "GET", token, from: request });
  if (res.status === 401 || res.status === 403) {
    return redirect(`/api/auth/expired?next=${encodeURIComponent(self)}`);
  }

  const data = (res.data.data ?? {}) as { url?: unknown };
  const url = typeof data.url === "string" ? data.url : "";
  if (res.status === 200 && /^https?:\/\//i.test(url)) {
    return redirect(url);
  }

  return message(typeof res.data.message === "string" ? res.data.message : "This resource can't be opened right now.");
}

/** 303 with a relative (or the file's absolute) Location: correct behind Nginx too. */
function redirect(location: string): Response {
  return new Response(null, { status: 303, headers: { Location: location, "Cache-Control": "no-store" } });
}

/** A tiny page with the reason (this opens in its own tab, so there's no page to show a notice on). */
function message(text: string): Response {
  const safe = text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Resource</title></head>
<body style="font-family:system-ui,sans-serif;background:#f6f5fa;color:#1a1530;display:grid;place-items:center;min-height:100vh;margin:0">
<main style="background:#fff;border-radius:16px;padding:32px;max-width:420px;text-align:center;box-shadow:0 1px 3px rgba(0,0,0,.08)">
<p style="margin:0 0 20px">${safe}</p><a href="${routes.myCourses}" style="color:#8437e7;font-weight:600">Go to My courses</a></main></body></html>`;
  return new Response(html, { status: 403, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
