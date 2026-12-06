import { NextResponse, type NextRequest } from "next/server";

/**
 * Quick login checks before the page renders (cookie presence only; the dashboard still asks
 * Laravel who the student is, and signs out an expired token).
 *  - /dashboard/... or /checkout while logged out       -> /login?next=/dashboard/... (back there after login)
 *  - /login, /register, /forgot-password while logged in -> ?next=... (same site only) or /dashboard,
 *    whatever else is in the URL (e.g. an old ?expired=1 link)
 *
 *  - any page with ?ref=CODE (an affiliate link) -> /api/ref/CODE?to=the page without ?ref
 *    (records the click and remembers the visitor, then comes straight back)
 *
 * No redirect loop: an expired token goes through /api/auth/expired, which deletes the cookie
 * before sending the student to /login?expired=1, so they arrive here logged out.
 */
const TOKEN_COOKIE = "csa_token"; // same name as lib/auth/cookies.ts (that file is server-only)
const AUTH_PAGES = ["/login", "/register", "/forgot-password"];

export function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const signedIn = Boolean(request.cookies.get(TOKEN_COOKIE)?.value);

  const ref = searchParams.get("ref");
  if (ref) {
    const rest = new URLSearchParams(searchParams);
    rest.delete("ref");
    const to = pathname + (rest.size ? `?${rest}` : "");
    const url = new URL(`/api/ref/${encodeURIComponent(ref.trim())}`, request.url);
    url.searchParams.set("to", to);
    return NextResponse.redirect(url);
  }

  if ((pathname.startsWith("/dashboard") || pathname === "/checkout") && !signedIn) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }

  if (AUTH_PAGES.includes(pathname) && signedIn) {
    return NextResponse.redirect(new URL(safeNext(searchParams.get("next")), request.url));
  }

  return NextResponse.next();
}

/** Only a path on this site ("/courses/x"), never another site ("//evil.com", "https://...") or an auth page. */
function safeNext(next: string | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return "/dashboard";
  return AUTH_PAGES.some((page) => next === page || next.startsWith(`${page}?`)) ? "/dashboard" : next;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/checkout",
    "/login",
    "/register",
    "/forgot-password",
    // affiliate links: any page with ?ref= (not the API routes or Next's own files)
    { source: "/((?!api/|_next/).*)", has: [{ type: "query", key: "ref" }] },
  ],
};
