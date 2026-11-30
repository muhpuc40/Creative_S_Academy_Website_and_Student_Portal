import { searchCourses } from "@/lib/api/courses";

/**
 * GET /api/search?q=... : live results for the navbar search box.
 *
 * Answered from the website's cached course list (the same one the menus and /courses use), so
 * typing in the search box never reaches Laravel. Same matching as the /courses?q= results page.
 */
const MAX_RESULTS = 6;

export async function GET(request: Request) {
  const q = (new URL(request.url).searchParams.get("q") ?? "").slice(0, 100);
  const courses = await searchCourses(q);

  return Response.json(
    { data: courses.slice(0, MAX_RESULTS), total: courses.length },
    // the same words typed again within a minute come from the browser's cache
    { headers: { "Cache-Control": "private, max-age=60" } },
  );
}
