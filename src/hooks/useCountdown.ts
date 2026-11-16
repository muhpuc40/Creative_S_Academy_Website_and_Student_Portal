"use client";

import { useEffect, useState } from "react";

/**
 * Whole seconds left until `until` (a Date.now() timestamp), ticking live down to 0.
 * Remount the component (new `key`) when `until` changes, so the count starts from the right value.
 */
export function useSecondsLeft(until: number): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (until <= Date.now()) return;
    const timer = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= until) window.clearInterval(timer);
    }, 250);
    return () => window.clearInterval(timer);
  }, [until]);

  return Math.max(0, Math.ceil((until - now) / 1000));
}
