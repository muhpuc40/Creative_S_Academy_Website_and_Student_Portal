"use client";

import { useEffect } from "react";

/**
 * For anything that opens on top of the page (modal, drawer, menu):
 * - Esc calls onClose
 * - the page behind does not scroll
 * Pass active=false while it is closed.
 */
export function useOverlay(active: boolean, onClose: () => void) {
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active, onClose]);

  useScrollLock(active);
}

/**
 * Stops the page from scrolling: the #page-scroll box (see .page-scroll in globals.css)
 * and, just in case, the window.
 * Several overlays can be open at once; the page unlocks when the last one closes.
 */
let lockCount = 0;

export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    lockCount++;
    setLocked(true);
    return () => {
      lockCount--;
      if (lockCount === 0) setLocked(false);
    };
  }, [active]);
}

function setLocked(locked: boolean) {
  const value = locked ? "hidden" : "";
  document.documentElement.style.overflow = value;
  const box = document.getElementById("page-scroll");
  if (box) box.style.overflow = value;
}
