"use client";

import { useEffect, useRef } from "react";

/**
 * The page scrollbar, the same on every device: a purple thumb floating over the page.
 *
 * A native scrollbar takes its own strip of the screen (a white line next to a colored
 * section) or, on phones, runs up behind the navbar. So the native one is hidden
 * (see .page-scroll in globals.css) and this thumb is drawn instead. It moves between the
 * navbar (--nav-h) and the course page's bottom Enroll bar (--sticky-bar-h), and can be dragged
 * with the mouse or a finger. Wheel, keyboard and touch scrolling of the page stay native.
 */
export function PageScrollbar() {
  const thumbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = document.getElementById("page-scroll");
    const thumb = thumbRef.current;
    if (!box || !thumb) return;

    const cssPx = (name: string) => parseFloat(getComputedStyle(box).getPropertyValue(name)) || 0;
    const navHeight = () => cssPx("--nav-h");

    // track = the screen height between the navbar and the bottom bar; the thumb moves inside it
    const measure = () => {
      const track = box.clientHeight - navHeight() - cssPx("--sticky-bar-h");
      const scrollable = box.scrollHeight - box.clientHeight;
      const height = Math.max((track * box.clientHeight) / box.scrollHeight, 40);
      return { track, scrollable, height };
    };

    const update = () => {
      const { track, scrollable, height } = measure();
      thumb.style.visibility = scrollable > 0 ? "visible" : "hidden";
      if (scrollable <= 0) return;
      const top = navHeight() + (box.scrollTop / scrollable) * (track - height);
      thumb.style.height = `${height}px`;
      thumb.style.transform = `translateY(${top}px)`;
    };

    // drag the thumb: moving it by 1px scrolls the page by the same share of its length
    const onPointerDown = (e: PointerEvent) => {
      e.preventDefault();
      const { track, scrollable, height } = measure();
      const startY = e.clientY;
      const startTop = box.scrollTop;
      const pagePerPx = scrollable / (track - height);
      const onMove = (ev: PointerEvent) => box.scrollTo({ top: startTop + (ev.clientY - startY) * pagePerPx, behavior: "instant" });
      const onUp = () => {
        thumb.removeEventListener("pointermove", onMove);
        thumb.removeEventListener("pointerup", onUp);
        thumb.removeEventListener("pointercancel", onUp);
      };
      thumb.setPointerCapture(e.pointerId);
      thumb.addEventListener("pointermove", onMove);
      thumb.addEventListener("pointerup", onUp);
      thumb.addEventListener("pointercancel", onUp);
    };

    // the page grows when images load or sections open, so watch its content too
    const resize = new ResizeObserver(update);
    resize.observe(box);
    Array.from(box.children).forEach((child) => resize.observe(child));

    box.addEventListener("scroll", update, { passive: true });
    thumb.addEventListener("pointerdown", onPointerDown);
    update();

    return () => {
      resize.disconnect();
      box.removeEventListener("scroll", update);
      thumb.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  return (
    <div
      ref={thumbRef}
      aria-hidden
      // the ::before strip makes it easier to grab with a finger without making it look wider
      className="fixed top-0 right-0.5 z-30 w-2 cursor-default touch-none rounded-full bg-brand-purple/80 transition-colors before:absolute before:inset-y-0 before:-left-3 before:-right-0.5 hover:bg-brand"
      style={{ visibility: "hidden" }}
    />
  );
}
