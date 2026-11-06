import type { MetadataRoute } from "next";
import { routes } from "@/config/site";
import { getAllCourses, getCategories } from "@/lib/api/courses";
import { absoluteUrl } from "@/lib/seo";

/**
 * /sitemap.xml : the home page, /courses, every category and every published course.
 * Only pages that really exist go in here (a sitemap full of 404s hurts SEO).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, courses] = await Promise.all([getCategories(), getAllCourses()]);

  return [
    { url: absoluteUrl(routes.home), changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl(routes.courses), changeFrequency: "daily", priority: 0.9 },
    ...categories.map((category) => ({
      url: absoluteUrl(routes.category(category.slug)),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...courses.map((course) => ({
      url: absoluteUrl(routes.course(course)),
      changeFrequency: "weekly" as const,
      priority: 0.8,
      ...(course.thumbnail && { images: [course.thumbnail] }),
    })),
  ];
}
