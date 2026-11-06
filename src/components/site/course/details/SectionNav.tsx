"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/format";

export type PageSection = { id: string; label: string };

/**
 * Tabs that jump to the sections of the course page. It sticks under the navbar
 * (and moves up when the navbar hides) and marks the section you are reading.
 */
export function SectionNav({ sections }: { sections: PageSection[] }) {
  const [active, setActive] = useState<string | undefined>(sections[0]?.id);
  const rowRef = useRef<HTMLDivElement>(null);

  // the page scrolls inside #page-scroll: the active section is the last one whose top
  // passed a line a quarter down the screen (anchor jumps land above that line)
  useEffect(() => {
    const box = document.getElementById("page-scroll");
    if (!box) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = Math.max((rowRef.current?.getBoundingClientRect().bottom ?? 0) + 24, window.innerHeight / 4);
      let current: string | undefined = sections[0]?.id;
      for (const { id } of sections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      // at the very bottom the last section is active even if it is short
      if (box.scrollTop + box.clientHeight >= box.scrollHeight - 4) current = sections.at(-1)?.id;
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    box.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      box.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, [sections]);

  // keep the active tab in view on phones (scroll the row only, never the page)
  useEffect(() => {
    const row = rowRef.current;
    const tab = row?.querySelector<HTMLElement>(`[data-section="${active}"]`);
    if (row && tab) row.scrollTo({ left: tab.offsetLeft - row.clientWidth / 2 + tab.offsetWidth / 2, behavior: "smooth" });
  }, [active]);

  if (sections.length < 2) return null;

  return (
    <nav aria-label="On this page" className="sticky-under-nav z-30 -mx-4 border-b border-line bg-white/95 backdrop-blur sm:mx-0">
      <div ref={rowRef} className="no-scrollbar flex gap-1 overflow-x-auto px-4 sm:px-0">
        {sections.map(({ id, label }) => (
          <a
            key={id}
            href={`#${id}`}
            data-section={id}
            onClick={() => setActive(id)}
            aria-current={active === id ? "true" : undefined}
            className={cn(
              "relative shrink-0 px-3 py-3.5 text-sm font-semibold transition",
              active === id ? "text-brand" : "text-muted hover:text-ink",
            )}
          >
            {label}
            <span className={cn("bg-brand-gradient absolute inset-x-3 bottom-0 h-0.5 rounded-full transition", active === id ? "opacity-100" : "opacity-0")} />
          </a>
        ))}
      </div>
    </nav>
  );
}
