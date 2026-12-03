import { forwardToLaravel } from "@/lib/student/server";

/** POST /api/student/classes/{id}/recording/complete   watched the recording: the live class counts as done */
export async function POST(request: Request, ctx: RouteContext<"/api/student/classes/[id]/recording/complete">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return Response.json({ message: "Not found.", reason: "not_found" }, { status: 404 });

  return forwardToLaravel(request, `/classes/${id}/recording/complete`, { body: {} });
}
