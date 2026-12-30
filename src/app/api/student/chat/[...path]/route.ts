import { cookies } from "next/headers";
import { TOKEN_COOKIE } from "@/lib/auth/cookies";
import { studentFileLink } from "@/lib/auth/laravel";
import { forwardChunk, forwardToLaravel } from "@/lib/student/server";

/**
 * Live chat: /api/student/chat/{path} -> Laravel /api/v1/student/chat/{path}, with the student's token.
 * One handler for all of them, because they only pass things on; Laravel checks who may do what.
 * Only the paths below are passed on.
 */
type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

const ALLOWED: Record<Method, RegExp> = {
  GET: /^(unread|file-types|settings|groups|groups\/\d+\/messages\/\d+\/info|groups\/\d+|groups\/\d+\/(messages|members|browse)|groups\/\d+\/uploads\/[0-9a-f-]{36}\/status)$/,
  POST: /^(live-auth|groups\/\d+\/(messages|read|uploads|leave|members|members\/find)|groups\/\d+\/messages\/\d+\/forward|groups\/\d+\/uploads\/[0-9a-f-]{36}\/complete)$/,
  PUT: /^(settings|groups\/\d+\/(permissions|mine)|groups\/\d+\/members\/\d+\/role|groups\/\d+\/messages\/\d+\/(pin|star|reaction))$/,
  PATCH: /^groups\/\d+\/messages\/\d+$/,
  DELETE: /^groups\/\d+\/(messages|members)\/\d+$/,
};

const FILE = /^groups\/\d+\/messages\/\d+\/file$/;
const GROUP = /^groups\/\d+$/;
const CHUNK = /^groups\/\d+\/uploads\/[0-9a-f-]{36}\/chunk$/;

async function handle(request: Request, ctx: RouteContext<"/api/student/chat/[...path]">): Promise<Response> {
  const method = request.method as Method;
  const path = (await ctx.params).path.join("/");
  const { search } = new URL(request.url);

  if (method === "GET" && FILE.test(path)) return file(`/chat/${path}${search}`);
  if (method === "POST" && CHUNK.test(path)) return forwardChunk(request, `/chat/${path}`); // streamed, not read here
  if (method === "POST" && GROUP.test(path)) return editGroup(request, `/chat/${path}`);
  if (!ALLOWED[method]?.test(path)) return Response.json({ message: "Not found." }, { status: 404 });

  const hasBody = method !== "GET" && method !== "DELETE";
  return forwardToLaravel(request, `/chat/${path}${search}`, {
    method,
    body: hasBody ? ((await request.json().catch(() => ({}))) as Record<string, unknown>) : undefined,
    allow403: true,
  });
}

/** Name, description and picture of a group (multipart). */
async function editGroup(request: Request, path: string): Promise<Response> {
  const incoming = await request.formData().catch(() => null);
  if (!incoming) return Response.json({ message: "Something went wrong. Please try again." }, { status: 400 });

  const form = new FormData();
  form.set("name", String(incoming.get("name") ?? ""));
  form.set("description", String(incoming.get("description") ?? ""));
  const picture = incoming.get("picture");
  if (picture instanceof File && picture.size > 0) form.set("picture", picture, picture.name);
  else if (incoming.get("remove_picture") === "1") form.set("remove_picture", "1");
  return forwardToLaravel(request, path, { form, allow403: true });
}

/** A picture, video or file: on to its signed link (good for 2 hours; the browser may keep it for one). */
async function file(path: string): Promise<Response> {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  const link = token ? await studentFileLink(path, token) : null;
  if (!link) return new Response("Not found.", { status: 404 });

  return new Response(null, { status: 302, headers: { Location: link, "Cache-Control": "private, max-age=3600" } });
}

export { handle as DELETE, handle as GET, handle as PATCH, handle as POST, handle as PUT };
