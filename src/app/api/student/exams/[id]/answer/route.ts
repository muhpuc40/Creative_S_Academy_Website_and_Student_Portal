import { forwardUpload } from "@/lib/student/server";

/** POST /api/student/exams/{id}/answer   multipart "file", up to 100 MB (streamed to Laravel) */
export async function POST(request: Request, ctx: RouteContext<"/api/student/exams/[id]/answer">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return Response.json({ message: "Not found.", reason: "not_found" }, { status: 404 });

  return forwardUpload(request, `/exams/${id}/answer`);
}
