"use client";

import { useEffect, useRef } from "react";

/**
 * The page scrollbar for mouse devices: a purple thumb floating over the page.
 *
 * A native scrollbar always takes its own strip of the screen, and next to a colored
 * section that strip shows up as a white line. So on mouse devices the native one is
 * hidden (see .page-scroll in globals.css) and this thumb is drawn instead. It starts
 * under the navbar (--nav-h) and can be dragged. Wheel, keyboard and touch scrolling stay native.
 * Phones and tablets keep their own scrollbar, which already floats over the page.
 */
export function PageScrollbar() {
  const thumbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = document.getElementById("page-scroll");
    const thumb = thumbRef.current;
    if (!box || !thumb) return;

    const navHeight = () => parseFloat(getComputedStyle(box).getPropertyValue("--nav-h")) || 0;

    // track = the screen height under the navbar; the thumb moves inside it
    const measure = () => {
      const track = box.clientHeight - navHeight();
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
      className="pointer-fine:block fixed top-0 right-0.5 z-30 hidden w-2 cursor-default touch-none rounded-full bg-brand-purple/80 transition-colors hover:bg-brand"
      style={{ visibility: "hidden" }}
    />
  );
}
