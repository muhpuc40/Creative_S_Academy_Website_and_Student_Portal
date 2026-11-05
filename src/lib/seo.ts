import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

/** "/courses" -> "https://creativesacademy.com/courses" */
export function absoluteUrl(path = "/"): string {
  return new URL(path, `${siteConfig.url}/`).toString();
}

/** The website share image from app/opengraph-image.tsx. */
export const defaultShareImage = {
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
  /** Custom share image (default: the website image from app/opengraph-image.tsx). */
  image?: { url: string; width?: number; height?: number; alt?: string };
  noIndex?: boolean;
};

/**
 * Metadata for one public page: title, description, canonical URL,
 * Open Graph and Twitter. Use it in every page:
 *   export const metadata = pageMetadata({ title: "All courses", path: "/courses" });
 * For dynamic pages (a course), call it inside generateMetadata().
 */
export function pageMetadata({ title, description = siteConfig.description, path, absoluteTitle, image = defaultShareImage, noIndex }: PageSeo): Metadata {
  // A page's openGraph replaces the parent's, so the share image is always set here.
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
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.url],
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
    // TODO: when the /courses?q= results page exists, add a SearchAction here
    // so Google can show a search box for the site.
  };
}

// TODO (course details page, later):
// - courseJsonLd(course): schema.org "Course" with provider, offers (price in BDT), hasCourseInstance (batch dates)
// - app/(site)/courses/[slug]/opengraph-image.tsx: share image with the course title + thumbnail + price
// - generateMetadata() in the course page using pageMetadata({ title: course.title, path: routes.course(course), image })
