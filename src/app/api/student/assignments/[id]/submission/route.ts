import { forwardToLaravel } from "@/lib/student/server";

/** POST /api/student/assignments/{id}/submission   { upload_id }: hands in the finished upload */
export async function POST(request: Request, ctx: RouteContext<"/api/student/assignments/[id]/submission">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return Response.json({ message: "Not found.", reason: "not_found" }, { status: 404 });

  const body = (await request.json().catch(() => ({}))) as { upload_id?: unknown };
  return forwardToLaravel(request, `/assignments/${id}/submission`, { body: { upload_id: typeof body.upload_id === "string" ? body.upload_id : "" } });
}
