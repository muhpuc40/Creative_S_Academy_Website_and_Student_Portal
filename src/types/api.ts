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
  display: DisplaySettings;
  hero: { slides: HeroSlide[] };
  popups: {
    welcome: Popup | null;
    promo: Popup | null;
    corner: CornerPopup | null;
  };
  settings: SiteSettings;
};
