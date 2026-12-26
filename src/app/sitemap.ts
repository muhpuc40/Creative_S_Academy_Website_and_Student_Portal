import type { MetadataRoute } from "next";
import { routes } from "@/config/site";
import { getCombos } from "@/lib/api/combos";
import { getAllCourses, getCategories } from "@/lib/api/courses";
import { absoluteUrl } from "@/lib/seo";

/**
 * /sitemap.xml : the home page, /courses, every category, every published course, every combo on offer,
 * and the About, Terms of Service, Privacy Policy and Developer pages.
 * Only pages that really exist go in here (a sitemap full of 404s hurts SEO).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, courses, combos] = await Promise.all([getCategories(), getAllCourses(), getCombos()]);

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
    ...(combos.length > 0 ? [{ url: absoluteUrl(routes.combos), changeFrequency: "daily" as const, priority: 0.8 }] : []),
    ...combos.map((combo) => ({
      url: absoluteUrl(routes.combo(combo)),
      changeFrequency: "daily" as const,
      priority: 0.7,
      ...(combo.thumbnail && { images: [combo.thumbnail] }),
    })),
    { url: absoluteUrl(routes.about), changeFrequency: "yearly", priority: 0.4 },
    { url: absoluteUrl(routes.terms), changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl(routes.privacy), changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl(routes.developer), changeFrequency: "yearly", priority: 0.2 },
  ];
}
