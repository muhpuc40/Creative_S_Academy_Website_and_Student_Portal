// localStorage / sessionStorage can throw (private mode, blocked cookies).
// These helpers never throw.

type Kind = "local" | "session";

function store(kind: Kind): Storage | null {
  try {
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

/** A small list of strings in localStorage (e.g. recent searches), newest first. */
export function readList(key: string): string[] {
  try {
    const value = JSON.parse(store("local")?.getItem(key) ?? "[]");
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export function pushToList(key: string, item: string, max = 5): string[] {
  const list = [item, ...readList(key).filter((v) => v.toLowerCase() !== item.toLowerCase())].slice(0, max);
  try {
    store("local")?.setItem(key, JSON.stringify(list));
  } catch {
    // ignore
  }
  return list;
}

export function clearList(key: string): void {
  try {
    store("local")?.removeItem(key);
  } catch {
    // ignore
  }
}

/** Any JSON value; `fallback` when it is missing or broken. */
export function readJson<T>(kind: Kind, key: string, fallback: T): T {
  try {
    const raw = store(kind)?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(kind: Kind, key: string, value: unknown): void {
  try {
    store(kind)?.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

export const STORAGE_KEYS = {
  recentSearches: "csa:recent-searches", // localStorage
  popupsSeen: "csa:popups-seen", // localStorage: { popupId: day it was last shown } (once / daily)
  visit: "csa:visit", // sessionStorage: { start, shown: popupIds } (delay from arrival / once per visit)
} as const;
