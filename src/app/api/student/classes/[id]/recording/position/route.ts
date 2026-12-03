import { forwardToLaravel } from "@/lib/student/server";

/** POST /api/student/classes/{id}/recording/position   { seconds }: the recording's resume point */
export async function POST(request: Request, ctx: RouteContext<"/api/student/classes/[id]/recording/position">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return Response.json({ message: "Not found.", reason: "not_found" }, { status: 404 });

  const body = (await request.json().catch(() => ({}))) as { seconds?: unknown };
  return forwardToLaravel(request, `/classes/${id}/recording/position`, { body: { seconds: Math.floor(Number(body.seconds) || 0) } });
}
