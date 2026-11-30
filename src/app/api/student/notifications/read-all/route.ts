import { forwardToLaravel } from "@/lib/student/server";

/** POST /api/student/notifications/read-all */
export async function POST(request: Request) {
  return forwardToLaravel(request, "/notifications/read-all", { body: {} });
}
