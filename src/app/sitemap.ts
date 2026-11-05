import type { MetadataRoute } from "next";
import { routes } from "@/config/site";
import { apiGet } from "@/lib/api/client";
import { absoluteUrl } from "@/lib/seo";
import type { CourseCard, Paginated } from "@/types/api";

/**
 * /sitemap.xml
 * Only pages that really exist go in here (a sitemap full of 404s hurts SEO).
 * Turn the flags on as the pages get built.
 */
const INCLUDE = {
  coursesPage: false, // /courses
  coursePages: false, // /courses/{slug}
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = [{ url: absoluteUrl(routes.home), changeFrequency: "daily", priority: 1 }];

  if (INCLUDE.coursesPage) {
    pages.push({ url: absoluteUrl(routes.courses), changeFrequency: "daily", priority: 0.9 });
  }

  if (INCLUDE.coursePages) {
    const courses = await getAllCourses();
    pages.push(
      ...courses.map((course) => ({
        url: absoluteUrl(routes.course(course)),
        changeFrequency: "weekly" as const,
        priority: 0.8,
        ...(course.thumbnail && { images: [course.thumbnail] }),
      })),
    );
  }

  return pages;
}

/** Every published course, page by page (the API returns at most 50 per page). */
async function getAllCourses(): Promise<CourseCard[]> {
  const all: CourseCard[] = [];
  for (let page = 1; page <= 40; page++) {
    const res = await apiGet<Paginated<CourseCard>>("/courses", { query: { per_page: 50, page } });
    if (!res?.data?.length) break;
    all.push(...res.data);
    if (page >= res.meta.last_page) break;
  }
  return all;
}
