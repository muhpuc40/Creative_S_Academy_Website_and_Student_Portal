import { forwardToLaravel } from "@/lib/student/server";

/**
 * POST /api/student/uploads   { original_name, total_bytes, mime_type?, assignment_id | exam_id }
 * Starts a chunked upload of a file for an assignment or an exam: 201 { upload_id, chunk_size, total_chunks }.
 * Laravel refuses it first if the work isn't open for this student or the file type / size isn't allowed.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const id = (value: unknown) => (typeof value === "number" && Number.isInteger(value) && value > 0 ? value : undefined);

  return forwardToLaravel(request, "/uploads", {
    body: {
      original_name: typeof body.original_name === "string" ? body.original_name : "",
      total_bytes: typeof body.total_bytes === "number" ? body.total_bytes : 0,
      mime_type: typeof body.mime_type === "string" && body.mime_type ? body.mime_type : null,
      assignment_id: id(body.assignment_id),
      exam_id: id(body.exam_id),
    },
  });
}
