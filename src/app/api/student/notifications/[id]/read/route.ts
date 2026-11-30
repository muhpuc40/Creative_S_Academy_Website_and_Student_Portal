import { forwardToLaravel } from "@/lib/student/server";

/** POST /api/student/notifications/{id}/read   (also called by the service worker when a browser notification is clicked) */
export async function POST(request: Request, ctx: RouteContext<"/api/student/notifications/[id]/read">) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return Response.json({ message: "Not found." }, { status: 404 });

  return forwardToLaravel(request, `/notifications/${id}/read`, { body: {} });
}
