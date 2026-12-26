// Static site settings. Anything the admin should control lives in the API
// (GET /api/v1/home) instead. Edit the values here directly.

export const siteConfig = {
  name: "Creative S Academy",
  shortName: "CS Academy",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://creative-s-academy.com").replace(/\/+$/, ""),
  tagline: "Learn. Create. Develop. Innovate.",
  description:
    "Develop skills and shape future-ready professionals through innovation and hands-on learning.",
  keywords: [
    "Creative S Academy",
    "CS Academy",
    "Fashion Graphic Design",
    "CLO3D Training",
    "Gerber AccuMark CAD/CAM",
    "Optitex PDS Training",
    "Lectra Modaris Training",
    "Wilcom E4 Embroidery",
    "Tech Pack Development",
    "Garment Merchandising",
    "Apparel Product Development",
    "Pattern Drafting & Grading",
    "Textile & Print Design",
    "Sustainable Fashion",
    "Spoken English",
    "IELTS Preparation",
    "Public Speaking"
  ],
  locale: "en_US",
  themeColor: "#8437e7",

  // TODO: replace with your real contact details.
  contact: {
    email: "support@creative-s-academy.com",
    call: "+8801796336330",
    telephone: "09649336330",
    address: "Sugandha 1 #kha House No 14, Chittagong, 4200",
  },

  // TODO: add your real page links. Empty links are hidden.
  // They are also used in the search-engine data (JSON-LD "sameAs").
  social: {
    facebook: "https://www.facebook.com/creativesacademybd",
    youtube: "https://www.youtube.com/channel/UC9GQ8fXcQKQXCLsh4AysJoA",
    linkedin: "https://www.linkedin.com/company/creativesacademybd/",
    instagram: "https://www.instagram.com/creaive_s_academy/",
    whatsapp: "https://wa.me/8801796336330",
    pinterest: "https://www.pinterest.com/creativesacademybd/",
    community: "https://www.facebook.com/groups/247950569679890",
  },

  // The video beside the FAQ on the home page: any YouTube link (watch, youtu.be, shorts or embed).
  // Empty = no video, the FAQ shows alone.
  faqVideo: {
    url: "https://youtu.be/VRN7JbPGoNw",
    title: "Get to know Creative S Academy",
  },

  certificateSite: "https://certificate.creative-s-academy.com",
} as const;

/** Who built the website: the footer credit and the /developer page. */
export const developer = {
  name: "Minhaj Uddin Hassan",
  role: "Software Developer",
  location: "Chattogram, Bangladesh",
  education: "Bachelor of Science (Engineering) in Computer Science and Engineering",
  photo: "/minhaj-uddin-hassan.jpg",
  portfolio: "https://minhaj.tech/",
  linkedin: "https://www.linkedin.com/in/minhajuddinhassan/",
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
  certificates: "/dashboard/certificates",
  /** An order's page, by its number (never the database id): /dashboard/payments/CSA-2611-0001 */
  order: (order: { order_no: string }) => `/dashboard/payments/${encodeURIComponent(order.order_no)}`,
  support: "/dashboard/support",
  newTicket: "/dashboard/support/new",
  /** A support ticket's page, by its number: /dashboard/support/TKT-2612-0001 */
  ticket: (ticketNo: string) => `/dashboard/support/${encodeURIComponent(ticketNo)}`,
  /** Live class Join button: records attendance, then opens the meeting (app/classes/[id]/join). */
  classJoin: (classId: number) => `/classes/${classId}/join`,
  /** An enrolled course's own pages, by the course slug: the overview, then its tabs. */
  learn: (slug: string) => `/dashboard/courses/${slug}`,
  learnTab: (slug: string, tab: "content" | "schedule" | "results" | "attendance" | "resources") => `/dashboard/courses/${slug}/${tab}`,
  /** The classroom: one module of the course, with one of its items open. */
  learnItem: (slug: string, moduleId: number, itemId?: number) =>
    `/dashboard/courses/${slug}/modules/${moduleId}${itemId ? `?item=${itemId}` : ""}`,
  /** Opens a course resource in a new tab (counts it as done; app/resources/[itemId]/open). */
  resourceOpen: (itemId: number) => `/resources/${itemId}/open`,
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  /** A certificate's public page, by its token (the link in its QR code): /certificate/k3x9... */
  certificate: (token: string) => `/certificate/${token}`,
  about: "/about-us",
  /** For students and website visitors (affiliates and instructors have their own, on their sites). */
  terms: "/terms-of-service",
  privacy: "/privacy-policy",
  /** Who built the website (linked from the footer). */
  developer: "/developer",
} as const;
