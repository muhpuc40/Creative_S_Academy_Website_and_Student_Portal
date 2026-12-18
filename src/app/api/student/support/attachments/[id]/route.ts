import { forwardFile } from "@/lib/student/server";

/** GET /api/student/support/attachments/{id}   a file from one of the student's own tickets */
export async function GET(_request: Request, ctx: RouteContext<"/api/student/support/attachments/[id]">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return new Response("Not found.", { status: 404 });

  return forwardFile(`/support/attachments/${id}`);
}
