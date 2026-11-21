/**
 * The cart: what the student is about to buy. Shared by the browser (lib/cart/client.ts) and the
 * server (lib/cart/server.ts reads it to render /checkout), so it lives in a small cookie.
 *
 * It holds EITHER one combo OR a list of courses, never both, because that is what Laravel
 * accepts in one order (a combo must be bought exactly as it is, with nothing added):
 *  - courses: any number of courses, each with the batch and payment plan picked at checkout
 *  - combo:   adding a combo empties the course list; adding a course removes the combo
 */
export const CART_COOKIE = "csa_cart";
export const CART_MAX_COURSES = 10;
const CART_DAYS = 30;

export type Plan = "full" | "installment";
export type CartCourse = { slug: string; batch?: number; plan?: Plan };
export type Cart = { courses: CartCourse[]; combo: string | null };

export const EMPTY_CART: Cart = { courses: [], combo: null };

const SLUG = /^[a-z0-9][a-z0-9-]{0,190}$/i;

/** Cookie value -> cart. Anything malformed is dropped, never trusted. */
export function parseCart(raw: string | undefined | null): Cart {
  if (!raw) return EMPTY_CART;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    try {
      data = JSON.parse(decodeURIComponent(raw));
    } catch {
      return EMPTY_CART;
    }
  }
  if (!data || typeof data !== "object") return EMPTY_CART;
  const { c, k } = data as { c?: unknown; k?: unknown };

  const seen = new Set<string>();
  const courses: CartCourse[] = [];
  for (const row of Array.isArray(c) ? c : []) {
    if (!row || typeof row !== "object") continue;
    const { s, b, p } = row as { s?: unknown; b?: unknown; p?: unknown };
    if (typeof s !== "string" || !SLUG.test(s) || seen.has(s)) continue;
    seen.add(s);
    courses.push({
      slug: s,
      batch: typeof b === "number" && Number.isInteger(b) && b > 0 ? b : undefined,
      plan: p === "installment" || p === "full" ? p : undefined,
    });
    if (courses.length === CART_MAX_COURSES) break;
  }

  const combo = typeof k === "string" && SLUG.test(k) ? k : null;
  // never both (a cart saved by an older version could have both): the combo wins
  return combo ? { courses: [], combo } : { courses, combo: null };
}

/** Cart -> cookie value (short keys: the cookie stays small). */
export function serializeCart(cart: Cart): string {
  const c = cart.courses.map(({ slug, batch, plan }) => ({ s: slug, ...(batch ? { b: batch } : {}), ...(plan ? { p: plan } : {}) }));
  return encodeURIComponent(JSON.stringify(cart.combo ? { c, k: cart.combo } : { c }));
}

/** document.cookie line for the cart (readable by JavaScript and the server; not a secret). */
export function cartCookieLine(cart: Cart): string {
  const empty = cart.courses.length === 0 && !cart.combo;
  const secure = typeof location !== "undefined" && location.protocol === "https:" ? "; Secure" : "";
  return `${CART_COOKIE}=${empty ? "" : serializeCart(cart)}; Path=/; Max-Age=${empty ? 0 : CART_DAYS * 86400}; SameSite=Lax${secure}`;
}
