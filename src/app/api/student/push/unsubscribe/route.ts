import { forwardToLaravel } from "@/lib/student/server";

/** POST /api/student/push/unsubscribe   browser notifications turned off on this browser */
export async function POST(request: Request) {
  return forwardToLaravel(request, "/push/unsubscribe", { body: {} });
}
