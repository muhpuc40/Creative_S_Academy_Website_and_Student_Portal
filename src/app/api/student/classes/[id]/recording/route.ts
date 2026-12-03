import { forwardToLaravel } from "@/lib/student/server";

/** GET /api/student/classes/{id}/recording   a live class's recording link (signed, 2 hours) and resume point */
export async function GET(request: Request, ctx: RouteContext<"/api/student/classes/[id]/recording">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return Response.json({ message: "Not found.", reason: "not_found" }, { status: 404 });

  return forwardToLaravel(request, `/classes/${id}/recording`, { method: "GET" });
}
