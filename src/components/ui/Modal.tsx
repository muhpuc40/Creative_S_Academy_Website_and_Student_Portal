"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { CloseIcon } from "./Icons";
import { useOverlay } from "@/hooks/useOverlay";
import { cn } from "@/lib/format";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  label: string;
  className?: string;
  children: React.ReactNode;
};

/** Centered dialog: closes on Esc, on backdrop click and on the X button. Locks page scroll. */
export function Modal({ open, onClose, label, className, children }: ModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useOverlay(open, onClose);

  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/60 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        // className replaces the default width, background and shadow (two max-w-* classes would clash)
        className={cn("relative max-h-[90vh] w-full overflow-y-auto rounded-2xl", className ?? "max-w-lg bg-white shadow-2xl")}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-white/90 text-ink shadow hover:bg-soft"
        >
          <CloseIcon />
        </button>
        {children}
      </div>
    </div>,
    document.body,
  );
}
