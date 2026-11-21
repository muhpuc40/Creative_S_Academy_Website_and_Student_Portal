// Static site settings. Anything the admin should control lives in the API
// (GET /api/v1/home) instead. Edit the values here directly.

export const siteConfig = {
  name: "Creative S Academy",
  shortName: "CS Academy",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://creativesacademy.com").replace(/\/+$/, ""),
  tagline: "Learn skills that shape your career",
  description:
    "Creative S Academy offers online courses with live classes, recorded lessons, real projects and certificates. Learn design, development, marketing and more.",
  keywords: [
    "online courses",
    "online learning Bangladesh",
    "live classes",
    "web development course",
    "graphic design course",
    "digital marketing course",
    "Creative S Academy",
  ],
  locale: "en_US",
  themeColor: "#8437e7",

  // TODO: replace with your real contact details.
  contact: {
    email: "support@creativesacademy.com",
    phone: "",
    address: "Dhaka, Bangladesh",
  },

  // TODO: add your real page links. Empty links are hidden.
  // They are also used in the search-engine data (JSON-LD "sameAs").
  social: {
    facebook: "",
    youtube: "",
    linkedin: "",
    instagram: "",
  },

  certificateSite: "https://certificate.creativesacademy.com",
} as const;

/**
 * Every app URL in one place, so links change in a single file.
 * Pages marked "not built" will 404 until they exist.
 */
export const routes = {
  home: "/",
  courses: "/courses",
  category: (slug: string) => `/courses?category=${encodeURIComponent(slug)}`,
  search: (q: string) => `/courses?q=${encodeURIComponent(q)}`,
  course: (course: { slug: string }) => `/courses/${course.slug}`,
  /** The cart (lib/cart): "Enroll now" adds to it and opens this page. */
  checkout: "/checkout",
  combos: "/combos",
  combo: (combo: { slug: string }) => `/combos/${combo.slug}`,
  dashboard: "/dashboard",
  myCourses: "/dashboard/courses",
  payments: "/dashboard/payments",
  /** An order's page, by its number (never the database id): /dashboard/payments/CSA-2611-0001 */
  order: (order: { order_no: string }) => `/dashboard/payments/${encodeURIComponent(order.order_no)}`,
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
} as const;
