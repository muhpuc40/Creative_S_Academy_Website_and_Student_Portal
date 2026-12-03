import { forwardToLaravel } from "@/lib/student/server";

/** POST /api/student/items/{id}/complete   "Mark as complete" on a recorded video */
export async function POST(request: Request, ctx: RouteContext<"/api/student/items/[id]/complete">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return Response.json({ message: "Not found.", reason: "not_found" }, { status: 404 });

  return forwardToLaravel(request, `/items/${id}/complete`, { body: {} });
}
