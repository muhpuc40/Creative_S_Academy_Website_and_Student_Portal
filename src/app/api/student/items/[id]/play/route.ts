import { forwardToLaravel } from "@/lib/student/server";

/** GET /api/student/items/{id}/play   a recorded video's link (signed, 2 hours) and resume point */
export async function GET(request: Request, ctx: RouteContext<"/api/student/items/[id]/play">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return Response.json({ message: "Not found.", reason: "not_found" }, { status: 404 });

  return forwardToLaravel(request, `/items/${id}/play`, { method: "GET" });
}
