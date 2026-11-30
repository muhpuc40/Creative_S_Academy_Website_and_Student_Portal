import { forwardToLaravel } from "@/lib/student/server";

/**
 * Browser notifications for this login.
 *   GET   { public_key, enabled }   the key the browser subscribes with (null = not set up on the server)
 *   POST  what pushManager.subscribe() returned: { endpoint, keys: { p256dh, auth } }
 */
export async function GET(request: Request) {
  return forwardToLaravel(request, "/push", { method: "GET" });
}

export async function POST(request: Request) {
  const raw: unknown = await request.json().catch(() => null);
  const data = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const keys = data.keys && typeof data.keys === "object" ? (data.keys as Record<string, unknown>) : {};

  return forwardToLaravel(request, "/push/subscribe", {
    body: { endpoint: data.endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } },
  });
}
