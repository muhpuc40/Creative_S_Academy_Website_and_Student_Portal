import type { NextConfig } from "next";
import type { RemotePattern } from "next/dist/shared/lib/image-config";

// Images (course thumbnails, hero, popups) are served by the Laravel API host.
const apiUrl = new URL(process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000");
const isLocalApi = ["localhost", "127.0.0.1"].includes(apiUrl.hostname);

const remotePatterns: RemotePattern[] = [
  {
    protocol: apiUrl.protocol.replace(":", "") as "http" | "https",
    hostname: apiUrl.hostname,
    port: apiUrl.port,
  },
  { protocol: "https", hostname: "**.creativesacademy.com" },
  // Demo thumbnails used by the seeders. Remove when real images are uploaded.
  { protocol: "https", hostname: "picsum.photos" },
  { protocol: "https", hostname: "fastly.picsum.photos" },
];

// Local Laravel serves storage files as http://localhost/storage/...
if (isLocalApi) {
  remotePatterns.push({ protocol: "http", hostname: "localhost" }, { protocol: "http", hostname: "127.0.0.1" });
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns,
    // Only when the API runs on this machine (development). Never true in production.
    dangerouslyAllowLocalIP: isLocalApi,
  },
  // The notification service worker: always the latest version, and it may only run this site's scripts.
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
