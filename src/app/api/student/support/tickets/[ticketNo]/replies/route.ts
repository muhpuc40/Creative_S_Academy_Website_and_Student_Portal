import { forwardSupportForm, TICKET_NO } from "@/lib/support/server";

/** POST /api/student/support/tickets/{ticketNo}/replies   multipart: message, attachments[] */
export async function POST(request: Request, ctx: RouteContext<"/api/student/support/tickets/[ticketNo]/replies">) {
  const { ticketNo } = await ctx.params;
  if (!TICKET_NO.test(ticketNo)) return Response.json({ message: "Ticket not found." }, { status: 404 });

  return forwardSupportForm(request, `/support/tickets/${ticketNo}/replies`, ["message"]);
}
