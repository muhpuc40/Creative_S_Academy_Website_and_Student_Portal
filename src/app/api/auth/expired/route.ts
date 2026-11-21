import { endSession } from "@/lib/auth/cookies";

/**
 * GET /api/auth/expired[?next=/dashboard/payments/CSA-2611-0001]
 * The dashboard (or checkout) sends the visitor here when Laravel no longer accepts the token
 * (expired or signed out from another device). Pages can't clear cookies, so this route does it.
 * A same-site ?next= is kept, so after logging in again they come back to where they were.
 */
export async function GET(request: Request) {
  await endSession();

  const next = new URL(request.url).searchParams.get("next");
  const safe = next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\");
  const location = `/login?expired=1${safe ? `&next=${encodeURIComponent(next)}` : ""}`;

  // relative Location: correct behind Nginx too (request.url can be the internal host)
  return new Response(null, { status: 303, headers: { Location: location } });
}
