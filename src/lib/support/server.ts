// Server only: the /api/student/support/* route handlers.
import { forwardToLaravel } from "@/lib/student/server";
import { fileProblem, MAX_FILES, MAX_MESSAGE, MAX_SUBJECT } from "./files";

/** Ticket numbers look like TKT-2612-0001. */
export const TICKET_NO = /^TKT-\d{4}-\d{4,}$/;

/**
 * Passes a support message (multipart) on to Laravel: only the named text fields (trimmed to their
 * limits) and at most 3 allowed files; a wrong file is refused here with Laravel's kind of 422.
 */
export async function forwardSupportForm(request: Request, path: string, fields: ("subject" | "message")[]): Promise<Response> {
  const incoming = await request.formData().catch(() => null);
  if (!incoming) return Response.json({ message: "Nothing was sent." }, { status: 422 });

  const form = new FormData();
  for (const field of fields) {
    const value = incoming.get(field);
    form.set(field, typeof value === "string" ? value.slice(0, field === "subject" ? MAX_SUBJECT : MAX_MESSAGE) : "");
  }

  const files = incoming.getAll("attachments[]").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > MAX_FILES) {
    return Response.json({ message: `You can attach up to ${MAX_FILES} files.`, errors: { attachments: [`You can attach up to ${MAX_FILES} files.`] } }, { status: 422 });
  }
  for (const file of files) {
    const problem = fileProblem(file);
    if (problem) return Response.json({ message: problem, errors: { attachments: [problem] } }, { status: 422 });
    form.append("attachments[]", file, file.name);
  }

  return forwardToLaravel(request, path, { form });
}
