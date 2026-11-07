import { cacheLife, cacheTag } from "next/cache";
import { apiGet, RETRY_SOON } from "./client";
import type { CatalogCategory, Category, CourseCard, CourseDetail } from "@/types/api";

/**
 * Course data for the website.
 *
 * Every course list on the site (navbar menu, footer, home page, /courses, a category,
 * search results, related courses, the sitemap) comes from ONE cached API call:
 *   GET /categories  ->  every category with its published courses
 * So a page costs the API 2 requests in total (/home + this; 3 on a course page: + its details).
 * The lists are worked out here, in memory.
 */

type Catalog = { categories: Category[]; courses: CourseCard[] };

/** All categories that have published courses (by name) and all published courses (newest first). */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheTag("courses");

  const res = await apiGet<{ data: CatalogCategory[] }>("/categories");
  if (res) cacheLife("minutes");
  else cacheLife(RETRY_SOON);

  const list = Array.isArray(res?.data) ? res.data : [];
  return {
    categories: list.map(({ id, name, slug, icon }) => ({ id, name, slug, icon })),
    // every course is in exactly one category; newest first, like the API's course lists
    courses: list.flatMap((category) => (Array.isArray(category.courses) ? category.courses : [])).sort((a, b) => b.id - a.id),
  };
}

export async function getCategories(): Promise<Category[]> {
  return (await getCatalog()).categories;
}

/** Every published course, newest first. */
export async function getAllCourses(): Promise<CourseCard[]> {
  return (await getCatalog()).courses;
}

export type CategoryWithCourses = { category: Category; courses: CourseCard[]; total: number };

/**
 * Every category with its courses (newest first) and its course count.
 * limit = how many courses to keep per category (the menus show 8; /courses shows all).
 */
export async function getCoursesByCategory(limit = 8): Promise<CategoryWithCourses[]> {
  const { categories, courses } = await getCatalog();
  return categories
    .map((category) => {
      const all = courses.filter((c) => c.category?.id === category.id);
      return { category, courses: all.slice(0, limit), total: all.length };
    })
    .filter((group) => group.total > 0);
}

export async function getCategoryCourses(categoryId: number): Promise<CourseCard[]> {
  return (await getAllCourses()).filter((c) => c.category?.id === categoryId);
}

/** Search by course title, like the API's ?q= (case does not matter). */
export async function searchCourses(q: string): Promise<CourseCard[]> {
  const term = q.trim().toLowerCase();
  return term ? (await getAllCourses()).filter((c) => c.title.toLowerCase().includes(term)) : [];
}

/** Other courses of the same category (for a course page). */
export async function getRelatedCourses(course: { id: number; category: { id: number } | null }, limit = 4): Promise<CourseCard[]> {
  if (!course.category) return [];
  return (await getCategoryCourses(course.category.id)).filter((c) => c.id !== course.id).slice(0, limit);
}

/** One published course with all its details, by its slug. null = not found (or the API is down). */
export async function getCourse(slug: string): Promise<CourseDetail | null> {
  "use cache";
  cacheTag("courses", `course-${slug}`);

  const res = await apiGet<{ data?: CourseDetail }>(`/courses/${encodeURIComponent(slug)}`);
  if (!res?.data?.slug) {
    // not found, or the API is down: ask again soon (a course published a moment ago shows up quickly)
    cacheLife(RETRY_SOON);
    return null;
  }
  cacheLife("minutes");
  return toCourseDetail(res.data);
}

/** Lists the page loops over are always arrays, even if the API leaves one out. */
function toCourseDetail(c: CourseDetail): CourseDetail {
  const list = <T,>(v: T[] | null | undefined): T[] => (Array.isArray(v) ? v : []);
  return {
    ...c,
    payment_plan: list(c.payment_plan),
    upcoming_batches: list(c.upcoming_batches),
    learning_outcomes: list(c.learning_outcomes),
    curriculum: list(c.curriculum).map((stage) => ({
      ...stage,
      modules: list(stage.modules).map((m) => ({ ...m, items: m.items ?? {}, previews: list(m.previews) })),
    })),
    faqs: list(c.faqs),
    rating: c.rating ?? { avg: 0, count: 0 },
    reviews: list(c.reviews),
  };
}
