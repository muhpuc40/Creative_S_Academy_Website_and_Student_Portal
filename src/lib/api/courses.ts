import { cacheLife, cacheTag } from "next/cache";
import { apiGet } from "./client";
import type { Category, CourseCard, Paginated } from "@/types/api";

type CourseQuery = { categoryId?: number; perPage?: number; q?: string };

/** One page of published courses (newest first) + the total count. The API allows at most 50 per page. */
export async function getCoursePage(options: CourseQuery = {}): Promise<{ courses: CourseCard[]; total: number }> {
  "use cache";
  cacheLife("minutes");
  cacheTag("courses");

  const res = await apiGet<Paginated<CourseCard>>("/courses", {
    query: { c_id: options.categoryId, per_page: options.perPage ?? 12, q: options.q },
  });
  const courses = Array.isArray(res?.data) ? res.data : [];
  return { courses, total: res?.meta?.total ?? courses.length };
}

export async function getCourses(options: CourseQuery = {}): Promise<CourseCard[]> {
  return (await getCoursePage(options)).courses;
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
    categories.map(async (category) => ({
      category,
      ...(await getCoursePage({ categoryId: category.id, perPage: perCategory })),
    })),
  );
  return groups.filter((g) => g.courses.length > 0);
}
