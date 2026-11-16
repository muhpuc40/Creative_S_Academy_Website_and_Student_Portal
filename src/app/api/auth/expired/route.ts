import { endSession } from "@/lib/auth/cookies";

/**
 * GET /api/auth/expired
 * The dashboard sends the visitor here when Laravel no longer accepts the token (expired or
 * signed out from another device). Pages can't clear cookies, so this route does it.
 */
export async function GET() {
  await endSession();
  // relative Location: correct behind Nginx too (request.url can be the internal host)
  return new Response(null, { status: 303, headers: { Location: "/login?expired=1" } });
}
