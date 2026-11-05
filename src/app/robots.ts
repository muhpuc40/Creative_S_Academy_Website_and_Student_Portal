import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

// Set NEXT_PUBLIC_NOINDEX=true on a staging/test server so Google never indexes it.
const blockAll = process.env.NEXT_PUBLIC_NOINDEX === "true";

export default function robots(): MetadataRoute.Robots {
  if (blockAll) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // private / non-content pages
      disallow: ["/dashboard", "/checkout", "/api/"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
