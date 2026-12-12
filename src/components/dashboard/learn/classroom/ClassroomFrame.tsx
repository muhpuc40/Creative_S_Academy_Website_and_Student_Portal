"use client";

import { useCallback, useState } from "react";
import { CloseIcon, ListIcon } from "@/components/ui/Icons";
import { useOverlay } from "@/hooks/useOverlay";
import { cn } from "@/lib/format";

/**
 * The classroom's two columns: the course outline on the left (from xl screens), the open item on
 * the right. Below xl the outline is a drawer, opened by the "Course content" button.
 */
export function ClassroomFrame({ outline, top, children }: { outline: React.ReactNode; top: React.ReactNode; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useOverlay(open, close);

  return (
    <div className="xl:grid xl:grid-cols-[19rem_minmax(0,1fr)] xl:items-start xl:gap-6">
      {/* below the topbar (h-16): the topbar stays on top of everything in the page. From lg the
          dashboard sidebar (w-64) is always shown and drawn above the page, so the drawer and its
          backdrop start at its right edge (lg:left-64), like the topbar. */}
      {open && <div className="fixed inset-x-0 bottom-0 top-16 z-40 bg-night/40 lg:left-64 xl:hidden" onClick={close} aria-hidden />}
      <aside
        aria-label="Course content"
        className={cn(
          "fixed bottom-0 left-0 top-16 z-50 w-[min(22rem,88vw)] overflow-y-auto lg:left-64 bg-page p-4 transition-[translate,visibility] duration-300",
          // xl: a column that stays in view (sticky inside the page's scroll box, under its top padding);
          // pr-3 keeps the counts clear of its own scrollbar
          "xl:visible xl:sticky xl:left-auto xl:top-4 xl:z-auto xl:max-h-[calc(100dvh-6rem)] xl:w-auto xl:translate-x-0 xl:rounded-2xl xl:bg-transparent xl:p-0 xl:pr-3 xl:shadow-none",
          // closed: off-screen and out of the tab order
          open ? "translate-x-0 shadow-2xl" : "invisible -translate-x-full",
        )}
        // a link in the drawer opens another item: close the drawer
        onClick={(e) => (e.target as HTMLElement).closest("a") && close()}
      >
        <div className="mb-3 flex items-center justify-between xl:hidden">
          <p className="font-semibold text-ink">Course content</p>
          <button type="button" onClick={close} className="grid size-9 place-items-center rounded-full hover:bg-surface" aria-label="Close">
            <CloseIcon className="size-5" />
          </button>
        </div>
        {outline}
      </aside>

      <div className="min-w-0 space-y-5">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink xl:hidden"
        >
          <ListIcon className="size-4" /> Course content
        </button>
        {top}
        {children}
      </div>
    </div>
  );
}
