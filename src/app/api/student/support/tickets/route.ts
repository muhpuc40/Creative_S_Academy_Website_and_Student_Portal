import { forwardSupportForm } from "@/lib/support/server";

/** POST /api/student/support/tickets   multipart: subject, message, attachments[] (up to 3) */
export async function POST(request: Request) {
  return forwardSupportForm(request, "/support/tickets", ["subject", "message"]);
}
