// Which popup may show on a page, and when. Pure rules + a small memory in the browser:
//   localStorage   csa:popups-seen  { popupId: "2026-11-07" }  the day each popup was last shown
//   sessionStorage csa:visit        { start, shown: [ids] }    this visit (the browser tab's session)

import { readJson, STORAGE_KEYS, writeJson } from "./storage";
import type { PopupRules } from "@/types/api";

type Visit = { start: number; shown: number[] };
type Seen = Record<string, string>;

/**
 * Does a page match the popup's pages?
 *   "*"              every page
 *   "/"              the home page only
 *   "/courses/*"     every page under /courses (/courses/react, /courses/a/b), not /courses itself
 *   "/courses/react" that page only
 * Only the path counts: /courses?category=design is "/courses".
 */
export function matchesPage(patterns: string[], pathname: string): boolean {
  const path = trimSlash(pathname);
  return patterns.some((pattern) => {
    if (pattern === "*") return true;
    if (pattern.endsWith("/*")) return path.startsWith(`${trimSlash(pattern.slice(0, -2))}/`);
    return trimSlash(pattern) === path;
  });
}

const trimSlash = (path: string) => (path === "/" ? "/" : path.replace(/\/+$/, ""));

/** The visit started when the visitor arrived on the site (the first page of this tab's session). */
export function visitStart(now = Date.now()): number {
  const visit = readVisit();
  if (visit.start) return visit.start;
  writeJson("session", STORAGE_KEYS.visit, { ...visit, start: now });
  return now;
}

/** Milliseconds until the popup's delay is over (counted from the arrival, so changing pages does not restart it). */
export function waitFor(popup: PopupRules, now = Date.now()): number {
  return Math.max(0, visitStart(now) + popup.delay_seconds * 1000 - now);
}

/** May this popup show on this page now, given how often it may show? */
export function canShow(popup: PopupRules, pathname: string, now = new Date()): boolean {
  if (!matchesPage(popup.pages, pathname)) return false;
  switch (popup.frequency) {
    case "once":
      return !readSeen()[popup.id];
    case "daily":
      return readSeen()[popup.id] !== day(now);
    case "per_visit":
      return !readVisit().shown.includes(popup.id);
    case "always":
      return true;
  }
}

/** Remember that the visitor has seen the popup (call it when it really appears). */
export function markShown(popup: PopupRules, now = new Date()): void {
  writeJson("local", STORAGE_KEYS.popupsSeen, { ...readSeen(), [popup.id]: day(now) });
  const visit = readVisit();
  if (!visit.shown.includes(popup.id)) writeJson("session", STORAGE_KEYS.visit, { ...visit, shown: [...visit.shown, popup.id] });
}

/** The visitor's own calendar day ("once a day" = once per local day). */
const day = (date: Date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

function readSeen(): Seen {
  const seen = readJson<unknown>("local", STORAGE_KEYS.popupsSeen, {});
  return typeof seen === "object" && seen !== null && !Array.isArray(seen) ? (seen as Seen) : {};
}

function readVisit(): Visit {
  const v = readJson<Partial<Visit> | null>("session", STORAGE_KEYS.visit, null);
  return {
    start: typeof v?.start === "number" ? v.start : 0,
    shown: Array.isArray(v?.shown) ? v.shown.filter((id): id is number => typeof id === "number") : [],
  };
}
