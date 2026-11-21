"use client";

import { useSyncExternalStore } from "react";
import { CART_COOKIE, CART_MAX_COURSES, cartCookieLine, EMPTY_CART, parseCart, type Cart, type CartCourse } from "./core";

/**
 * The cart as global client state: every component that calls useCart() sees the same cart and
 * re-renders when it changes (navbar count, Enroll buttons, checkout). Stored in the csa_cart
 * cookie, so it survives reloads, the login detour, and is read by the server for /checkout.
 */

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedCart: Cart = EMPTY_CART;

function readRaw(): string {
  const prefix = `${CART_COOKIE}=`;
  return document.cookie.split("; ").find((part) => part.startsWith(prefix))?.slice(prefix.length) ?? "";
}

/** Same object until the cookie changes (useSyncExternalStore needs a stable snapshot). */
function snapshot(): Cart {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedCart = parseCart(raw);
  }
  return cachedCart;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // another tab may have changed the cart
  const onFocus = () => listener();
  window.addEventListener("focus", onFocus);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("focus", onFocus);
  };
}

function write(next: Cart) {
  document.cookie = cartCookieLine(next);
  listeners.forEach((listener) => listener());
}

export function useCart(): Cart {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY_CART);
}

/** Number of things in the cart (navbar badge): a combo counts as one. */
export const cartCount = (cart: Cart) => (cart.combo ? 1 : cart.courses.length);

export const cart = {
  /** Enroll on a course: add it (once). A combo in the cart is taken out (it can't be mixed). */
  addCourse(slug: string) {
    const current = snapshot();
    const has = current.courses.some((c) => c.slug === slug);
    const courses = has || current.courses.length >= CART_MAX_COURSES ? current.courses : [...current.courses, { slug }];
    write({ courses, combo: null });
  },
  removeCourse(slug: string) {
    const current = snapshot();
    write({ ...current, courses: current.courses.filter((c) => c.slug !== slug) });
  },
  /** The batch / payment plan picked at checkout for one course. */
  setCourse(slug: string, change: Omit<CartCourse, "slug">) {
    const current = snapshot();
    write({ ...current, courses: current.courses.map((c) => (c.slug === slug ? { ...c, ...change } : c)) });
  },
  /** Enroll on a combo: the cart becomes just this combo (any courses in it are taken out). */
  setCombo(slug: string) {
    write({ courses: [], combo: slug });
  },
  removeCombo() {
    write({ ...snapshot(), combo: null });
  },
  /** After an order: everything in the cart was just ordered. */
  clear() {
    write(EMPTY_CART);
  },
};
