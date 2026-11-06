import type { DisplaySettings, HeroSlide } from "@/types/api";

/**
 * What the home page hero shows, decided from Website > Hero settings (data.display).
 *
 *   course list | hero content | shows
 *   ----------- | ------------ | -------------------------------------------------
 *   on          | off          | course list
 *   off         | on           | hero content slider (course list if no slide is shown)
 *   off         | off          | course list (the fallback, as before hero content existed)
 *   on          | on           | hero content slider if it has slides, else course list.
 *                                The admin panel never saves this (one choice per group),
 *                                so it only happens with bad data; this rule keeps it predictable.
 */
export type HeroMode = "content" | "courses";

const DEFAULT_INTERVAL_MS = 5000;

export function resolveHeroMode(display: DisplaySettings, slides: HeroSlide[]): HeroMode {
  const contentOn = display.hero_content?.status === true;
  return contentOn && slides.length > 0 ? "content" : "courses";
}

/** Auto-slide time in ms, or null when auto-slide is off. Used by both hero sliders. */
export function sliderInterval(display: DisplaySettings): number | null {
  const setting = display.hero_slider_interval;
  if (setting && setting.status === false) return null;
  const ms = Number(setting?.value);
  // keep it sensible even if the stored value is odd
  return Number.isFinite(ms) && ms >= 2000 && ms <= 30000 ? ms : DEFAULT_INTERVAL_MS;
}

/** True for dark colors ("#1a1530"), so the text on top can be white. */
export function isDarkColor(hex: string | null): boolean {
  if (!hex || !/^#[0-9a-f]{6}$/i.test(hex)) return false;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b < 150;
}
