import { readFields } from "@/lib/auth/respond";
import { forwardToLaravel } from "@/lib/student/server";

/** PUT /api/student/account/password -> Laravel PUT password. Laravel signs out every other device. */
export async function PUT(request: Request) {
  const body = await readFields(request, ["current_password", "password", "password_confirmation"] as const);
  return forwardToLaravel(request, "/password", { method: "PUT", body });
}
