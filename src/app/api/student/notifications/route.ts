import { forwardToLaravel } from "@/lib/student/server";

/** GET /api/student/notifications?page=2   the bell's list, newest first (15 a page) */
export async function GET(request: Request) {
  const page = Number(new URL(request.url).searchParams.get("page")) || 1;

  return forwardToLaravel(request, `/notifications?page=${Math.min(Math.max(Math.trunc(page), 1), 1000)}`, { method: "GET" });
}
