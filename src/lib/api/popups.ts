import { cacheLife, cacheTag } from "next/cache";
import { apiGet, RETRY_SOON } from "./client";
import { isObj, str, type Obj } from "./normalize";
import type { CornerPopup, ModalPopup, PopupFrequency, PopupRules, PopupsData } from "@/types/api";

/**
 * The popups that are on (GET /popups), for every page of the site.
 * Which one shows on which page, when and how often is decided in the browser (lib/popups.ts).
 */
export async function getPopups(): Promise<PopupsData> {
  "use cache";
  cacheTag("popups");

  const res = await apiGet<{ data?: unknown }>("/popups");
  if (res) cacheLife("minutes");
  else cacheLife(RETRY_SOON);

  const d = isObj(res?.data) ? res.data : {};
  return {
    modals: list(d.modals, toModal),
    corners: list(d.corners, toCorner),
  };
}

// ---- normalizing: a popup with broken data is left out, never shown half-broken ----

const FREQUENCIES: PopupFrequency[] = ["once", "per_visit", "daily", "always"];

function list<T>(v: unknown, to: (o: Obj) => T | null): T[] {
  return Array.isArray(v) ? v.map((o) => (isObj(o) ? to(o) : null)).filter((p): p is T => p !== null) : [];
}

function toRules(o: Obj): PopupRules | null {
  if (typeof o.id !== "number") return null;
  const pages = Array.isArray(o.pages) ? o.pages.map(str).filter((p): p is string => p !== null) : [];
  if (pages.length === 0) return null;
  const delay = typeof o.delay_seconds === "number" ? o.delay_seconds : 0;
  return {
    id: o.id,
    pages,
    delay_seconds: Math.min(Math.max(delay, 0), 600),
    frequency: FREQUENCIES.includes(o.frequency as PopupFrequency) ? (o.frequency as PopupFrequency) : "per_visit",
  };
}

function toModal(o: Obj): ModalPopup | null {
  const rules = toRules(o);
  const title = str(o.title);
  if (!rules || !title) return null;
  const buttonText = str(o.button_text);
  const buttonLink = str(o.button_link);
  return {
    ...rules,
    image: str(o.image),
    title,
    body: str(o.body),
    // a button needs both what it says and where it goes
    button_text: buttonText && buttonLink ? buttonText : null,
    button_link: buttonText && buttonLink ? buttonLink : null,
  };
}

function toCorner(o: Obj): CornerPopup | null {
  const rules = toRules(o);
  const image = str(o.image);
  if (!rules || !image) return null;
  return { ...rules, image, link: str(o.link) };
}
