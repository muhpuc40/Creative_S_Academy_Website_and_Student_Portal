// Server only (next/headers): the signed-in student's own data, for the dashboard and checkout.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { fromOtherSite } from "@/lib/auth/respond";
import { TOKEN_COOKIE } from "@/lib/auth/cookies";
import { studentApi, studentChunk, studentFile, type LaravelResponse } from "@/lib/auth/laravel";

/**
 * GET /api/v1/student{path} with the student's token, for server components.
 * Reads cookies, so call it inside a <Suspense> boundary.
 *  - no token / Laravel says 401 or 403 -> signed out (back to /login)
 *  - anything else comes back as is: check `status` (404 = not theirs / not found, 503 = API down)
 */
export async function studentGet(path: string): Promise<LaravelResponse> {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) redirect("/login");

  const res = await studentApi(path, { method: "GET", token });
  if (res.status === 401 || res.status === 403) redirect("/api/auth/expired");
  return res;
}

/**
 * For the /api/student/* route handlers: sends the student's request on to Laravel with their token
 * and passes Laravel's answer (data, or message + field errors) straight back to the browser.
 * A missing or rejected token answers 401 { expired: true }, so the page can send them to log in.
 * POST with a body by default; pass { method: "GET" } to read, or `form` for multipart (a photo).
 * `allow403`: in Live chat 403 means "only group admins can do this", not "signed out".
 */
export async function forwardToLaravel(
  request: Request,
  path: string,
  payload: { body?: Record<string, unknown>; form?: FormData; method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; allow403?: boolean } = {},
): Promise<Response> {
  const blocked = fromOtherSite(request);
  if (blocked) return blocked;

  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  const { allow403 = false, ...rest } = payload;
  const res = token ? await studentApi(path, { ...rest, token, from: request }) : null;
  if (!res || res.status === 401 || (res.status === 403 && !allow403)) {
    return Response.json({ message: "Your session has ended. Please log in again.", expired: true }, { status: 401 });
  }

  return Response.json(res.data, { status: res.status });
}

/** One piece of a chunked upload is 10 MB (chunkit's chunk_size); this leaves room for the form around it. */
const MAX_CHUNK_BYTES = 12 * 1024 * 1024;

/**
 * For the chunk route handler of a student's chunked upload: streams the piece straight on to Laravel
 * (with its Upload-Offset header) and passes the answer back, Upload-Offset included.
 */
export async function forwardChunk(request: Request, path: string): Promise<Response> {
  const blocked = fromOtherSite(request);
  if (blocked) return blocked;

  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) return Response.json({ message: "Your session has ended. Please log in again.", expired: true }, { status: 401 });

  if (!(request.headers.get("content-type") ?? "").startsWith("multipart/form-data") || !request.body) {
    return Response.json({ message: "Nothing was sent." }, { status: 422 });
  }
  if (Number(request.headers.get("content-length")) > MAX_CHUNK_BYTES) {
    return Response.json({ message: "This piece of the file is too large." }, { status: 413 });
  }

  const res = await studentChunk(path, request, token);
  if (res.status === 401 || res.status === 403) {
    return Response.json({ message: "Your session has ended. Please log in again.", expired: true }, { status: 401 });
  }
  return Response.json(res.data, { status: res.status, headers: res.offset !== null ? { "Upload-Offset": res.offset } : undefined });
}

/**
 * For a route handler that hands the student one of their private files (a support attachment):
 * streams Laravel's file with its type and name; anything else (not theirs, signed out) is a 404.
 * Images open in the browser, other files download (Laravel decides, in Content-Disposition).
 */
export async function forwardFile(path: string): Promise<Response> {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  const res = token ? await studentFile(path, token) : null;
  if (!res || !res.ok || !res.body) return new Response("Not found.", { status: 404 });

  const headers = new Headers({ "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=3600" });
  for (const name of ["content-type", "content-length", "content-disposition"]) {
    const value = res.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new Response(res.body, { status: 200, headers });
}
