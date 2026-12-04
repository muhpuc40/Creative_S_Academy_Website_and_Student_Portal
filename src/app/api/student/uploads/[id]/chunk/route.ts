import { forwardChunk } from "@/lib/student/server";

/** POST /api/student/uploads/{id}/chunk   multipart: index, chunk  + header Upload-Offset (streamed to Laravel) */
export async function POST(request: Request, ctx: RouteContext<"/api/student/uploads/[id]/chunk">) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return Response.json({ message: "Upload not found." }, { status: 404 });

  return forwardChunk(request, `/uploads/${id}/chunk`);
}
