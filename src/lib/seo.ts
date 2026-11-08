import type { Metadata } from "next";
import { routes, siteConfig } from "@/config/site";
import type { ComboCard, ComboDetail, CourseCard, CourseDetail } from "@/types/api";

/** "/courses" -> "https://creativesacademy.com/courses" */
export function absoluteUrl(path = "/"): string {
  return new URL(path, `${siteConfig.url}/`).toString();
}

/** The website share image from app/opengraph-image.tsx. */
const defaultShareImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${siteConfig.name}: ${siteConfig.tagline}`,
};

type PageSeo = {
  title: string;
  description?: string;
  /** Path of the page, used for the canonical URL. */
  path: string;
  /** Use the title as is, without the " | Creative S Academy" suffix. */
  absoluteTitle?: boolean;
  /**
   * Custom share image (default: the website image from app/opengraph-image.tsx).
   * null = the page has its own opengraph-image.tsx file, which Next adds by itself.
   */
  image?: { url: string; width?: number; height?: number; alt?: string } | null;
  noIndex?: boolean;
};

/**
 * Metadata for one public page: title, description, canonical URL,
 * Open Graph and Twitter. Use it in every page:
 *   export const metadata = pageMetadata({ title: "All courses", path: "/courses" });
 * For dynamic pages (a course), call it inside generateMetadata().
 */
export function pageMetadata({ title, description = siteConfig.description, path, absoluteTitle, image = defaultShareImage, noIndex }: PageSeo): Metadata {
  // A page's openGraph replaces the parent's, so the share image is always set here
  // (unless the page has its own opengraph-image file; X then uses that og:image too).
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      url: path,
      title,
      description,
      ...(image && { images: [image] }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(image && { images: [image.url] }),
    },
    ...(noIndex && { robots: { index: false, follow: false } }),
  };
}

// ---- Structured data (JSON-LD) for search engines ----

const sameAs = () => Object.values(siteConfig.social).filter(Boolean);

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: siteConfig.name,
    url: siteConfig.url,
    logo: absoluteUrl("/logo.png"),
    description: siteConfig.description,
    ...(siteConfig.contact.email ? { email: siteConfig.contact.email } : {}),
    ...(siteConfig.contact.phone ? { telephone: siteConfig.contact.phone } : {}),
    ...(sameAs().length > 0 ? { sameAs: sameAs() } : {}),
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.url,
    inLanguage: "en",
    // lets Google show a search box for the site (the /courses?q= results page)
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: absoluteUrl(`${routes.courses}?q={search_term_string}`) },
      "query-input": "required name=search_term_string",
    },
  };
}

/** Breadcrumb trail for Google ("Home › Courses › Design"). Pass the same items as <Breadcrumbs>. */
export function breadcrumbJsonLd(items: { label: string; href?: string }[], currentPath: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.label,
      item: absoluteUrl(item.href ?? currentPath),
    })),
  };
}

/** A list of courses (the /courses pages): each links to its details page. */
export function courseListJsonLd(courses: CourseCard[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: courses.map((course, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: absoluteUrl(routes.course(course)),
      name: course.title,
    })),
  };
}

/** schema.org "Course": provider, price in BDT, upcoming batches and the rating (only when there are reviews). */
export function courseJsonLd(course: CourseDetail, description: string) {
  const url = absoluteUrl(routes.course(course));
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description,
    url,
    ...(course.thumbnail && { image: course.thumbnail }),
    inLanguage: "en",
    ...(course.level && { educationalLevel: course.level }),
    ...(course.category && { about: course.category.name }),
    provider: { "@type": "EducationalOrganization", name: siteConfig.name, sameAs: siteConfig.url },
    ...(course.price && {
      offers: {
        "@type": "Offer",
        category: course.price.final > 0 ? "Paid" : "Free",
        price: course.price.final,
        priceCurrency: "BDT",
        availability: "https://schema.org/InStock",
        url,
      },
    }),
    ...(course.upcoming_batches.length > 0 && {
      hasCourseInstance: course.upcoming_batches.map((batch) => ({
        "@type": "CourseInstance",
        name: batch.name,
        courseMode: "Online",
        ...(batch.start_date && { startDate: batch.start_date }),
        ...(batch.approx_end_date && { endDate: batch.approx_end_date }),
        ...(batch.instructor && { instructor: { "@type": "Person", name: batch.instructor.name } }),
      })),
    }),
    ...(course.rating.count > 0 && {
      aggregateRating: { "@type": "AggregateRating", ratingValue: course.rating.avg, ratingCount: course.rating.count, bestRating: 5 },
    }),
  };
}

/** /combos : the list of combo offers. */
export function comboListJsonLd(combos: ComboCard[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: combos.map((combo, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(routes.combo(combo)), name: combo.title })),
  };
}

/** A combo: an offer of several courses for one price, valid until its deadline. */
export function comboJsonLd(combo: ComboDetail, description: string) {
  const url = absoluteUrl(routes.combo(combo));
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: combo.title,
    description,
    url,
    ...(combo.thumbnail && { image: combo.thumbnail }),
    brand: { "@type": "Brand", name: siteConfig.name },
    offers: {
      "@type": "Offer",
      price: combo.price.final,
      priceCurrency: "BDT",
      availability: "https://schema.org/InStock",
      ...(combo.ends_at && { priceValidUntil: combo.ends_at.slice(0, 10) }),
      url,
    },
    isRelatedTo: combo.courses.map((course) => ({ "@type": "Course", name: course.title, url: absoluteUrl(routes.course(course)) })),
  };
}
