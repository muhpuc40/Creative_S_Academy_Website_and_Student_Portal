import { forwardToLaravel } from "@/lib/student/server";

/** POST /api/student/account/devices/logout { id: 12 } -> Laravel POST logout (signs out that one device). */
export async function POST(request: Request) {
  const data = (await request.json().catch(() => ({}))) as { id?: unknown };
  const id = Number(data.id);
  if (!Number.isInteger(id) || id <= 0) return Response.json({ message: "Pick a device." }, { status: 422 });
  return forwardToLaravel(request, "/logout", { body: { id } });
}
