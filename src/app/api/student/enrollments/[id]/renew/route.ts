import { forwardToLaravel } from "@/lib/student/server";

/**
 * POST /api/student/enrollments/{id}/renew   creates a renewal order (201 { data: order }), or
 * 422 { reason, order_no? } (e.g. one is already waiting for payment).
 */
export async function POST(request: Request, ctx: RouteContext<"/api/student/enrollments/[id]/renew">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return Response.json({ message: "Not found.", reason: "not_found" }, { status: 404 });

  return forwardToLaravel(request, `/enrollments/${id}/renew`, { body: {} });
}
