import { forwardToLaravel } from "@/lib/student/server";

/** POST /api/student/account/profile (multipart: name, avatar, remove_avatar) -> Laravel POST profile. Email and phone can't change. */
export async function POST(request: Request) {
  const incoming = await request.formData().catch(() => null);
  if (!incoming) return Response.json({ message: "Something went wrong. Please try again." }, { status: 400 });

  const form = new FormData();
  form.set("name", String(incoming.get("name") ?? ""));
  const avatar = incoming.get("avatar");
  if (avatar instanceof File && avatar.size > 0) form.set("avatar", avatar, avatar.name);
  else if (incoming.get("remove_avatar") === "1") form.set("remove_avatar", "1");

  return forwardToLaravel(request, "/profile", { form });
}
