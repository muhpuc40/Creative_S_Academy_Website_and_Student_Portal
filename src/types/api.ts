// Shapes returned by the Laravel API (api.creativesacademy.com).
// Keep these in sync with the Laravel API Resources.

export type Category = {
  id: number;
  name: string;
  slug: string;
  icon: string | null;
};

/** GET /api/v1/categories : a category with its published courses (newest first). */
export type CatalogCategory = Category & { courses: CourseCard[] };

export type CoursePrice = {
  actual: number;
  discount_type: "flat" | "percent" | null;
  discount_value: number;
  final: number;
};

export type CourseBatch = {
  id: number;
  name: string;
  start_date: string | null;
  enroll_last_date: string | null;
  seat_limit: number | null;
  seats_left: number | null;
};

export type CourseCard = {
  id: number;
  title: string;
  slug: string;
  thumbnail: string | null;
  level: string | null;
  category: { id: number; name: string; slug: string } | null;
  price: CoursePrice | null;
  batch: CourseBatch | null;
};

// ---- Combo offers: several courses for one price (GET /api/v1/combos, /api/v1/combos/{slug}) ----

/** courses_total = the courses' own prices added up; final = what the combo costs. */
export type ComboPrice = { courses_total: number; final: number; you_save: number };

export type ComboCard = {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  thumbnail: string | null;
  course_count: number;
  courses: { id: number; title: string; slug: string }[];
  price: ComboPrice;
  ends_at: string | null;
};

export type ComboDetail = Omit<ComboCard, "course_count" | "courses"> & {
  /** every course inside, as a full course card */
  courses: CourseCard[];
  starts_at: string | null;
};

// ---- Course details page (GET /api/v1/courses/{slug}) ----

/** Lesson kinds inside a module (backend: App\Enums\ItemType). */
export type CourseItemType = "recorded" | "live" | "resources" | "assignment" | "exam";

export type CourseInstructor = { name: string; designation: string | null; avatar: string | null };

/** An upcoming batch on the details page: also has its end date and instructor. */
export type CourseDetailBatch = CourseBatch & {
  approx_end_date: string | null;
  instructor: CourseInstructor | null;
};

export type CoursePreview = { name: string; thumbnail: string | null; url: string };

export type CourseModule = {
  title: string;
  week: number | null;
  objective: string | null;
  /** how many items of each kind, e.g. { recorded: 2, live: 1 } */
  items: Partial<Record<CourseItemType, number>>;
  /** free preview videos of this module */
  previews: CoursePreview[];
};

/** One stage of the curriculum (Beginning, Intermediate...) with its modules. */
export type CourseStage = {
  title: string;
  description: string | null;
  duration_days: number | null;
  modules: CourseModule[];
};

export type CourseDetail = {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  thumbnail: string | null;
  preview_video: string | null;
  level: string | null;
  category: { id: number; name: string; slug: string } | null;
  price: CoursePrice | null;
  /** each installment and when it is due */
  payment_plan: { name: string; amount: number; due: string }[];
  upcoming_batches: CourseDetailBatch[];
  learning_outcomes: string[];
  curriculum: CourseStage[];
  faqs: { question: string; answer: string }[];
  rating: { avg: number; count: number };
  reviews: { name: string | null; rating: number; comment: string | null; date: string | null }[];
};

// ---- Home page content (GET /api/v1/home) ----

/** One slide of the hero (admin: Website > Hero content). */
export type HeroSlide = {
  id: number;
  title: string;
  subtitle: string | null;
  image: string | null;
  button_text: string | null;
  button_link: string | null;
  /** "#1a1530" or null */
  bg_color: string | null;
  /** full image URL or null */
  bg_image: string | null;
};

/**
 * Switches from Website > Hero settings, by action name (backend: App\Enums\DisplayAction).
 * Known ones are listed; new actions added on the backend arrive here too.
 */
export type DisplayActionName = "default_course_list" | "hero_content" | "hero_slider_interval";
export type DisplaySetting = { status: boolean; value: string | number | null };
export type DisplaySettings = Partial<Record<DisplayActionName, DisplaySetting>> & Record<string, DisplaySetting | undefined>;

export type SiteSettings = {
  meta_pixel_id: string | null;
  whatsapp_number: string | null;
  whatsapp_message: string | null;
};

export type HomeData = {
  display: DisplaySettings;
  hero: { slides: HeroSlide[] };
  settings: SiteSettings;
};

// ---- Popups (GET /api/v1/popups, admin: Website > Popups) ----

/** How often one visitor sees a popup (backend: App\Enums\PopupFrequency). */
export type PopupFrequency = "once" | "per_visit" | "daily" | "always";

/** When and where a popup shows. */
export type PopupRules = {
  id: number;
  /** "*" = every page, "/" = home, "/courses/*" = every page under /courses, "/courses/ui-ux" = that page */
  pages: string[];
  /** seconds after the visitor arrived on the site (not after each page) */
  delay_seconds: number;
  frequency: PopupFrequency;
};

/** A modal in the middle of the page: image (optional) + title + text + button. Welcome = frequency "once". */
export type ModalPopup = PopupRules & {
  image: string | null;
  title: string;
  body: string | null;
  button_text: string | null;
  button_link: string | null;
};

/** A small image in the bottom-left corner, optionally a link. */
export type CornerPopup = PopupRules & { image: string; link: string | null };

/** Popups that are on, in the admin's order. */
export type PopupsData = { modals: ModalPopup[]; corners: CornerPopup[] };

/**
 * A certificate's public page (/certificate/{token}). Dates are "YYYY-MM-DD".
 * html: the certificate itself (its styles + the sheet), the same template as its PDF.
 */
export type CertificateView = {
  certificate_no: string;
  name: string;
  course: string;
  batch: string;
  completed_on: string;
  issued_on: string;
  issuer: string;
  /** this page's full address (what the QR code opens) */
  url: string;
  /** the PDF, from the API */
  download_url: string;
  html: string;
};
