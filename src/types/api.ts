// Shapes returned by the Laravel API (api.creativesacademy.com).
// Keep these in sync with the Laravel API Resources.

export type Category = {
  id: number;
  name: string;
  slug: string;
  icon: string | null;
};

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
  category: { id: number; name: string } | null;
  price: CoursePrice | null;
  batch: CourseBatch | null;
};

export type Paginated<T> = {
  data: T[];
  meta: { page: number; last_page: number; per_page: number; total: number };
};

// ---- Home page content (GET /api/v1/home) ----

export type HeroContent = {
  title: string;
  subtitle: string | null;
  image: string | null;
  button_text: string | null;
  button_link: string | null;
};

/**
 * Welcome and promo popups can be:
 *  - "image":  just an image (optionally clickable through `link`)
 *  - "design": image (optional) + title + body + button
 */
export type Popup = {
  type: "image" | "design";
  image: string | null;
  link: string | null;
  title: string | null;
  body: string | null;
  button_text: string | null;
};

/** The corner popup is always just an image. */
export type CornerPopup = {
  image: string;
  link: string | null;
};

export type SiteSettings = {
  meta_pixel_id: string | null;
  whatsapp_number: string | null;
  whatsapp_message: string | null;
};

export type HomeData = {
  hero: HeroContent | null;
  popups: {
    welcome: Popup | null;
    promo: Popup | null;
    corner: CornerPopup | null;
  };
  settings: SiteSettings;
};
