import { NextResponse } from "next/server";
import { keepVisitor, VISITOR_COOKIE } from "@/lib/auth/cookies";
import { recordRefClick } from "@/lib/auth/laravel";

/**
 * GET /api/ref/{code}?to=/courses/x
 * proxy.ts sends every ?ref=CODE link here. Laravel records the click; when the affiliate is
 * approved, this browser gets the csa_visitor cookie, which sign-up sends along so the new student
 * belongs to that affiliate. Then on to the page without ?ref, whether or not it was tracked.
 */
export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const url = new URL(request.url);
  const to = safePath(url.searchParams.get("to"));

  if (/^[A-Za-z0-9_-]{1,40}$/.test(code)) {
    const cookieHeader = request.headers.get("cookie") ?? "";
    const visitorToken = cookieHeader.match(new RegExp(`(?:^|;\\s*)${VISITOR_COOKIE}=([^;]+)`))?.[1];
    const click = await recordRefClick(code, {
      visitorToken,
      landingUrl: new URL(`${to}${to.includes("?") ? "&" : "?"}ref=${code}`, url.origin).toString(),
      courseSlug: to.match(/^\/courses\/([A-Za-z0-9_-]+)\/?(?:\?|$)/)?.[1], // /courses/{slug}: a click for that course
      from: request,
    });
    if (click.tracked && click.visitorToken) await keepVisitor(click.visitorToken, click.cookieDays ?? 30);
  }

  return NextResponse.redirect(new URL(to, url.origin), 307);
}

/** Only a path on this site, never another site ("//evil.com", "https://..."). */
function safePath(path: string | null): string {
  return path && path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/\\") ? path : "/";
}
