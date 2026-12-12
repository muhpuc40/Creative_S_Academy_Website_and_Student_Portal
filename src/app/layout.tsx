import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import { MetaPixel } from "@/components/shared/MetaPixel";
import { siteConfig } from "@/config/site";
import { getHomeData } from "@/lib/api/home";
import { themeScript } from "@/lib/theme";
import "./globals.css";

// Self-hosted fonts (Inter for text, Poppins for headings): no request to Google at build or run time.
const inter = localFont({
  src: "../fonts/inter-latin-variable.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});
const poppins = localFont({
  src: [
    { path: "../fonts/poppins-latin-500-normal.woff2", weight: "500" },
    { path: "../fonts/poppins-latin-600-normal.woff2", weight: "600" },
    { path: "../fonts/poppins-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-poppins",
  display: "swap",
});

// Defaults for every page. Pages add their own title / canonical with pageMetadata() from "@/lib/seo".
export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: `${siteConfig.name} | ${siteConfig.tagline}`, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  keywords: [...siteConfig.keywords],
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  category: "education",
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    locale: siteConfig.locale,
    title: `${siteConfig.name} | ${siteConfig.tagline}`,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} | ${siteConfig.tagline}`,
    description: siteConfig.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  // Google Search Console: put the code in NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION.
  verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined },
};

export const viewport: Viewport = {
  themeColor: siteConfig.themeColor,
};

/**
 * Root layout, shared by both parts of the app:
 *   (site)      -> public website      (components/site)
 *   (dashboard) -> student dashboard   (components/dashboard)
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the script below may add data-theme before React starts (only on <html>)
    <html lang="en" className={`${inter.variable} ${poppins.variable}`} suppressHydrationWarning>
      <head>
        {/* the student panel's light/dark choice, set before the first paint so it never flashes */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-screen flex-col">
        {children}
        {/* loads the pixel ID from the API and reads the URL, so it never holds the page back */}
        <Suspense fallback={null}>
          <Pixel />
        </Suspense>
      </body>
    </html>
  );
}

async function Pixel() {
  const { settings } = await getHomeData();
  return <MetaPixel pixelId={settings.meta_pixel_id} />;
}
