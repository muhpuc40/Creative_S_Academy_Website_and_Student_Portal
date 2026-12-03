// Server only: an enrolled course's pages (Laravel /api/v1/student/learn/{slug}/...).
import { cache } from "react";
import { studentGet } from "@/lib/student/server";

/** Course slugs: letters, digits, "-" and "_" (the same rule as Laravel's route). */
export function validSlug(slug: string): boolean {
  return /^[A-Za-z0-9_-]{1,200}$/.test(slug);
}

/** GET learn/{slug}/outline, read once per request: the course header and the classroom share it. */
export const getOutline = cache((slug: string) => studentGet(`/learn/${slug}/outline`));

/** GET learn/{slug}[/page]: the overview ("") or one of the tab pages. */
export function getLearnPage(slug: string, page: "" | "schedule" | "results" | "attendance" | "resources" | `modules/${number}`) {
  return studentGet(`/learn/${slug}${page ? `/${page}` : ""}`);
}
