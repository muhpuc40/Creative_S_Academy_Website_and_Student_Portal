import { cacheLife, cacheTag } from "next/cache";
import { apiGet } from "./client";
import type { CornerPopup, DisplaySettings, HeroSlide, HomeData, Popup, SiteSettings } from "@/types/api";

/**
 * Home page content: display switches, hero slides, the 3 popups and site settings (pixel, WhatsApp).
 * Cached for a few minutes, so the API is not hit on every visit.
 * Anything missing comes back as null, and the UI then hides it or shows the default.
 */
export async function getHomeData(): Promise<HomeData> {
  "use cache";
  cacheLife("minutes");
  cacheTag("home");

  const res = await apiGet<{ data?: unknown }>("/home");
  return normalizeHome(res?.data);
}

// ---- normalizing: never trust the shape blindly ----

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown): string | null => (typeof v === "string" && v.trim() !== "" ? v.trim() : null);

function normalizeHome(data: unknown): HomeData {
  const d = isObj(data) ? data : {};
  const popups = isObj(d.popups) ? d.popups : {};

  const hero = isObj(d.hero) ? d.hero : {};

  return {
    display: toDisplay(d.display),
    hero: { slides: Array.isArray(hero.slides) ? hero.slides.map(toSlide).filter((s): s is HeroSlide => s !== null) : [] },
    popups: {
      welcome: toPopup(popups.welcome),
      promo: toPopup(popups.promo),
      corner: toCorner(popups.corner),
    },
    settings: toSettings(d.settings),
  };
}

function toSlide(v: unknown): HeroSlide | null {
  if (!isObj(v) || !str(v.title)) return null;
  const color = str(v.bg_color);
  return {
    id: typeof v.id === "number" ? v.id : 0,
    title: str(v.title)!,
    subtitle: str(v.subtitle),
    image: str(v.image),
    button_text: str(v.button_text),
    button_link: str(v.button_link),
    bg_color: color && /^#[0-9a-f]{6}$/i.test(color) ? color : null, // never put unchecked text into a style
    bg_image: str(v.bg_image),
  };
}

/** Every {status, value} the API sends, by action name. Unknown actions are kept as they are. */
function toDisplay(v: unknown): DisplaySettings {
  if (!isObj(v)) return {};
  const display: DisplaySettings = {};
  for (const [name, setting] of Object.entries(v)) {
    if (!isObj(setting)) continue;
    const value = setting.value;
    display[name] = {
      status: setting.status === true,
      value: typeof value === "number" || typeof value === "string" ? value : null,
    };
  }
  return display;
}

function toPopup(v: unknown): Popup | null {
  if (!isObj(v)) return null;
  const popup: Popup = {
    type: v.type === "design" ? "design" : "image",
    image: str(v.image),
    link: str(v.link),
    title: str(v.title),
    body: str(v.body),
    button_text: str(v.button_text),
  };
  // An image popup needs an image; a design popup needs at least a title or an image.
  if (popup.type === "image" && !popup.image) return null;
  if (popup.type === "design" && !popup.title && !popup.image) return null;
  return popup;
}

function toCorner(v: unknown): CornerPopup | null {
  if (!isObj(v) || !str(v.image)) return null;
  return { image: str(v.image)!, link: str(v.link) };
}

function toSettings(v: unknown): SiteSettings {
  const s = isObj(v) ? v : {};
  return {
    meta_pixel_id: str(s.meta_pixel_id),
    whatsapp_number: str(s.whatsapp_number),
    whatsapp_message: str(s.whatsapp_message),
  };
}
