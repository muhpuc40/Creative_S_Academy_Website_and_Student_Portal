import { forwardToLaravel } from "@/lib/student/server";
import { TICKET_NO } from "@/lib/support/server";

/** POST /api/student/support/tickets/{ticketNo}/close */
export async function POST(request: Request, ctx: RouteContext<"/api/student/support/tickets/[ticketNo]/close">) {
  const { ticketNo } = await ctx.params;
  if (!TICKET_NO.test(ticketNo)) return Response.json({ message: "Ticket not found." }, { status: 404 });

  return forwardToLaravel(request, `/support/tickets/${ticketNo}/close`, { body: {} });
}
