"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { CloseIcon } from "@/components/ui/Icons";
import { useOverlay } from "@/hooks/useOverlay";

/** A small window over the whole panel (topbar and menu too), but inside it, where the dark theme applies. */
export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const close = useRef<HTMLButtonElement>(null);
  useOverlay(true, onClose);
  useEffect(() => close.current?.focus({ preventScroll: true }), []);

  return createPortal(
    <div className="fixed inset-0 z-[70] grid place-items-center p-4">
      <div className="absolute inset-0 bg-night/60" onClick={onClose} aria-hidden />
      <div role="dialog" aria-modal="true" aria-label={title} className="relative flex max-h-[85dvh] w-full max-w-sm flex-col rounded-2xl bg-surface text-ink shadow-2xl">
        <div className="flex shrink-0 items-center justify-between gap-3 pb-3 pl-6 pr-4 pt-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button ref={close} type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full text-muted hover:bg-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-brand">
            <CloseIcon />
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto px-6 pb-6">{children}</div>
      </div>
    </div>,
    panelElement(),
  );
}

export const panelElement = () => document.querySelector(".student-panel") ?? document.body;

export const dialogButton =
  "h-11 w-full rounded-full text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:pointer-events-none disabled:opacity-50";
