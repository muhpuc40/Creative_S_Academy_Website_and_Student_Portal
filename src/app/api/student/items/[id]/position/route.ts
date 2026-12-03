import { forwardToLaravel } from "@/lib/student/server";

/** POST /api/student/items/{id}/position   { seconds }: the video's resume point (about once a minute) */
export async function POST(request: Request, ctx: RouteContext<"/api/student/items/[id]/position">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return Response.json({ message: "Not found.", reason: "not_found" }, { status: 404 });

  const body = (await request.json().catch(() => ({}))) as { seconds?: unknown };
  return forwardToLaravel(request, `/items/${id}/position`, { body: { seconds: Math.floor(Number(body.seconds) || 0) } });
}
