"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Options = {
  count: number;
  /** Auto-slide time in ms, or null for no auto-slide. */
  intervalMs: number | null;
};

/**
 * Logic for a one-slide-at-a-time carousel built on a scroll-snap track
 * (native swipe on phones, smooth scrolling between slides).
 *
 * Auto-slide never runs when:
 *  - there is only one slide, or intervalMs is null
 *  - the visitor touches it (resumes a moment after)
 *  - a keyboard user has focus inside it (so they can read and use the slide)
 *  - the browser tab is hidden
 * It does NOT pause just because the mouse is over it: the hero is full width,
 * so the mouse is almost always there and the slider would never move.
 * With "reduced motion" turned on in the system, slides change without the scroll animation.
 * Nothing is fetched while sliding: all slides are already on the page.
 */
export function useCarousel({ count, intervalMs }: Options) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const touchTimer = useRef<number | undefined>(undefined);

  const goTo = useCallback(
    (i: number) => {
      const track = trackRef.current;
      if (!track || count === 0) return;
      const next = (i + count) % count;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      track.scrollTo({ left: next * track.clientWidth, behavior: reduceMotion ? "instant" : "smooth" });
    },
    [count],
  );

  // keep the dots in sync when the visitor swipes
  const onScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    setIndex(Math.round(track.scrollLeft / track.clientWidth));
  }, []);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => () => window.clearTimeout(touchTimer.current), []);

  const paused = focused || touched || tabHidden;

  useEffect(() => {
    if (!intervalMs || count < 2 || paused) return;
    const id = window.setTimeout(() => goTo(index + 1), intervalMs);
    return () => window.clearTimeout(id);
  }, [intervalMs, count, paused, index, goTo]);

  /** Spread on the carousel's root element. */
  const pauseHandlers = {
    // a mouse click on a dot or arrow also focuses it, but that is not :focus-visible,
    // so only keyboard focus pauses (otherwise one click would stop the slider for good)
    onFocusCapture: (e: React.FocusEvent) => setFocused(e.target.matches(":focus-visible")),
    onBlurCapture: () => setFocused(false),
    onTouchStart: () => {
      window.clearTimeout(touchTimer.current);
      setTouched(true);
    },
    onTouchEnd: () => {
      // give the visitor time to read the slide they swiped to
      touchTimer.current = window.setTimeout(() => setTouched(false), intervalMs ?? 0);
    },
  };

  return { trackRef, index, goTo, onScroll, pauseHandlers };
}
