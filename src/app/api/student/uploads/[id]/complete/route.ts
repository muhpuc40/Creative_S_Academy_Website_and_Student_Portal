import { forwardToLaravel } from "@/lib/student/server";

/** POST /api/student/uploads/{id}/complete   every piece is in: the server joins them (then poll status) */
export async function POST(request: Request, ctx: RouteContext<"/api/student/uploads/[id]/complete">) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return Response.json({ message: "Upload not found." }, { status: 404 });

  return forwardToLaravel(request, `/uploads/${id}/complete`, { body: {} });
}
