// Meta Pixel helpers. The pixel itself is loaded by <MetaPixel />.
// Use trackEvent() anywhere in client components, e.g.
//   trackEvent("InitiateCheckout", { value: 7000, currency: "BDT" })

type Fbq = (command: "init" | "track" | "trackCustom", name: string, params?: Record<string, unknown>) => void;

declare global {
  interface Window {
    fbq?: Fbq;
  }
}

/** Standard events: PageView, ViewContent, Lead, CompleteRegistration, InitiateCheckout, Purchase ... */
export function trackEvent(name: string, params?: Record<string, unknown>): void {
  if (typeof window !== "undefined" && typeof window.fbq === "function") {
    window.fbq("track", name, params);
  }
}

export function trackCustomEvent(name: string, params?: Record<string, unknown>): void {
  if (typeof window !== "undefined" && typeof window.fbq === "function") {
    window.fbq("trackCustom", name, params);
  }
}

/** Pixel IDs are digits only. Anything else is ignored (never injected into the page). */
export function isValidPixelId(id: string | null | undefined): id is string {
  return typeof id === "string" && /^\d{6,20}$/.test(id);
}
