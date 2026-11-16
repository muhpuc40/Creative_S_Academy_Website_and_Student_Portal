"use client";

import { useSyncExternalStore } from "react";

/**
 * True while the visitor is signed in (the readable "csa_auth" hint cookie, set next to the
 * httpOnly token). Only for showing "Dashboard" instead of "Login"; the dashboard itself checks
 * the real token on the server. False during server render, so there is no hydration mismatch.
 */
export function useSignedIn(): boolean {
  return useSyncExternalStore(subscribe, readCookie, () => false);
}

const readCookie = () => /(?:^|;\s*)csa_auth=1(?:;|$)/.test(document.cookie);

// Cookies have no change event; re-check when the tab regains focus (e.g. logged out in another tab).
function subscribe(onChange: () => void) {
  window.addEventListener("focus", onChange);
  return () => window.removeEventListener("focus", onChange);
}
