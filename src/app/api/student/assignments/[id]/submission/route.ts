import { forwardUpload } from "@/lib/student/server";

/** POST /api/student/assignments/{id}/submission   multipart "file", up to 100 MB (streamed to Laravel) */
export async function POST(request: Request, ctx: RouteContext<"/api/student/assignments/[id]/submission">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return Response.json({ message: "Not found.", reason: "not_found" }, { status: 404 });

  return forwardUpload(request, `/assignments/${id}/submission`);
}
