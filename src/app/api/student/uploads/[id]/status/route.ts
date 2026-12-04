import { forwardToLaravel } from "@/lib/student/server";

/** GET /api/student/uploads/{id}/status   where the upload stands (to resume it, or to wait for the join) */
export async function GET(request: Request, ctx: RouteContext<"/api/student/uploads/[id]/status">) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return Response.json({ message: "Upload not found." }, { status: 404 });

  return forwardToLaravel(request, `/uploads/${id}/status`, { method: "GET" });
}
