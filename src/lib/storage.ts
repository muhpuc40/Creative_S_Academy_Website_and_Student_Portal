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

export function readFlag(kind: Kind, key: string): boolean {
  try {
    return store(kind)?.getItem(key) === "1";
  } catch {
    return false;
  }
}

export function setFlag(kind: Kind, key: string): void {
  try {
    store(kind)?.setItem(key, "1");
  } catch {
    // ignore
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

export const STORAGE_KEYS = {
  recentSearches: "csa:recent-searches", // localStorage
  welcomeSeen: "csa:welcome-seen", // localStorage: once per browser
  promoSeen: "csa:promo-seen", // sessionStorage: once per session
  cornerClosed: "csa:corner-closed", // sessionStorage: hidden for this session after closing
} as const;
