// Server only. The signed-in student, for the dashboard.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { TOKEN_COOKIE } from "./cookies";
import { studentApi } from "./laravel";
import type { Student } from "@/types/auth";

/**
 * The signed-in student (GET /api/v1/student/me). Read once per request (React cache), so the
 * topbar and the page can both call it.
 *
 * Reads cookies, so with Cache Components it must be called inside a <Suspense> boundary.
 *  - no token            -> /login
 *  - Laravel says 401    -> /api/auth/expired (clears the cookies, then /login)
 *  - Laravel unreachable -> null (the page shows a "try again" message instead of logging out)
 */
export const getCurrentStudent = cache(async (): Promise<Student | null> => {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) redirect("/login");

  const res = await studentApi("/me", { method: "GET", token });
  if (res.status === 401 || res.status === 403) redirect("/api/auth/expired");
  if (res.status !== 200 || !res.data.user) return null;

  return res.data.user as Student;
});
