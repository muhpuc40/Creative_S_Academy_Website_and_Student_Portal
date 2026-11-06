import { cacheLife, cacheTag } from "next/cache";
import { apiGet } from "./client";
import type { Category, CourseCard, CourseDetail, Paginated } from "@/types/api";

type CourseQuery = { categoryId?: number; perPage?: number; page?: number; q?: string };

/** The API returns at most 50 courses per page. */
const MAX_PER_PAGE = 50;

/** One page of published courses (newest first) + the total count. */
export async function getCoursePage(options: CourseQuery = {}): Promise<{ courses: CourseCard[]; total: number; lastPage: number }> {
  "use cache";
  cacheLife("minutes");
  cacheTag("courses");

  const res = await apiGet<Paginated<CourseCard>>("/courses", {
    query: { c_id: options.categoryId, per_page: options.perPage ?? 12, page: options.page, q: options.q },
  });
  const courses = Array.isArray(res?.data) ? res.data : [];
  return { courses, total: res?.meta?.total ?? courses.length, lastPage: res?.meta?.last_page ?? 1 };
}

export async function getCourses(options: CourseQuery = {}): Promise<CourseCard[]> {
  return (await getCoursePage(options)).courses;
}

/** Every published course (optionally of one category or matching a search), page by page. */
export async function getAllCourses(options: Omit<CourseQuery, "perPage" | "page"> = {}): Promise<CourseCard[]> {
  const all: CourseCard[] = [];
  for (let page = 1; page <= 40; page++) {
    const { courses, lastPage } = await getCoursePage({ ...options, perPage: MAX_PER_PAGE, page });
    all.push(...courses);
    if (courses.length === 0 || page >= lastPage) break;
  }
  return all;
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("courses");

  const res = await apiGet<{ data: Category[] }>("/categories");
  return Array.isArray(res?.data) ? res.data : [];
}

export type CategoryWithCourses = { category: Category; courses: CourseCard[]; total: number };

/** Every category with its first courses and its total course count. Empty categories are left out. */
export async function getCoursesByCategory(perCategory = 8): Promise<CategoryWithCourses[]> {
  const categories = await getCategories();
  const groups = await Promise.all(
    categories.map(async (category) => {
      const { courses, total } = await getCoursePage({ categoryId: category.id, perPage: perCategory });
      return { category, courses, total };
    }),
  );
  return groups.filter((g) => g.courses.length > 0);
}

/** One published course with all its details, by its slug. null = not found (or the API is down). */
export async function getCourse(slug: string): Promise<CourseDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("courses", `course-${slug}`);

  const res = await apiGet<{ data?: CourseDetail }>(`/courses/${encodeURIComponent(slug)}`);
  return res?.data?.slug ? toCourseDetail(res.data) : null;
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
