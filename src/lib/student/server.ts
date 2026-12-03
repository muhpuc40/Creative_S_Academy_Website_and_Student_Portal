// Server only (next/headers): the signed-in student's own data, for the dashboard and checkout.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { fromOtherSite } from "@/lib/auth/respond";
import { TOKEN_COOKIE } from "@/lib/auth/cookies";
import { studentApi, studentUpload, type LaravelResponse } from "@/lib/auth/laravel";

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
 * POST with a body by default; pass { method: "GET" } to read.
 */
export async function forwardToLaravel(
  request: Request,
  path: string,
  payload: { body?: Record<string, unknown>; method?: "GET" | "POST" } = {},
): Promise<Response> {
  const blocked = fromOtherSite(request);
  if (blocked) return blocked;

  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  const res = token ? await studentApi(path, { ...payload, token, from: request }) : null;
  if (!res || res.status === 401 || res.status === 403) {
    return Response.json({ message: "Your session has ended. Please log in again.", expired: true }, { status: 401 });
  }

  return Response.json(res.data, { status: res.status });
}

/** Laravel caps student uploads at 100 MB; this allows for the form's own few bytes around the file. */
const MAX_UPLOAD_BYTES = 100 * 1024 * 1024 + 256 * 1024;

/**
 * For the upload route handlers (assignment files, exam answers): streams the multipart upload
 * straight on to Laravel and passes its answer back. A file over 100 MB is refused here first.
 */
export async function forwardUpload(request: Request, path: string): Promise<Response> {
  const blocked = fromOtherSite(request);
  if (blocked) return blocked;

  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) return Response.json({ message: "Your session has ended. Please log in again.", expired: true }, { status: 401 });

  if (!(request.headers.get("content-type") ?? "").startsWith("multipart/form-data") || !request.body) {
    return Response.json({ message: "Choose a file to upload.", errors: { file: ["Choose a file to upload."] } }, { status: 422 });
  }
  if (Number(request.headers.get("content-length")) > MAX_UPLOAD_BYTES) {
    const message = "The file is larger than 100 MB. Please make it smaller (for example, zip it) and try again.";
    return Response.json({ message, errors: { file: [message] } }, { status: 413 });
  }

  const res = await studentUpload(path, request, token);
  if (res.status === 401 || res.status === 403) {
    return Response.json({ message: "Your session has ended. Please log in again.", expired: true }, { status: 401 });
  }
  return Response.json(res.data, { status: res.status });
}
