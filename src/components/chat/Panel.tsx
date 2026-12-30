"use client";

import { ChevronLeftIcon, CloseIcon } from "@/components/ui/Icons";
import { clearError, useChat } from "@/lib/chat/store";
import { cn } from "@/lib/format";

type Props = {
  title: string;
  onClose: () => void;
  /** opened from Group info: goes back there instead */
  back?: boolean;
  /** a button at the right of the title */
  action?: React.ReactNode;
  children: React.ReactNode;
};

/** The column beside the messages on a large screen; over them on a smaller one. */
export function Panel({ title, onClose, back = false, action, children }: Props) {
  const { error } = useChat();
  const close = () => {
    clearError();
    onClose();
  };

  return (
    <aside aria-label={title} onKeyDown={(e) => e.key === "Escape" && close()} className="absolute inset-0 z-20 flex flex-col bg-surface text-ink xl:static xl:w-80 xl:shrink-0 xl:border-l xl:border-line">
      <header className="flex h-16 shrink-0 items-center gap-2 border-b border-line px-3">
        <button type="button" onClick={close} aria-label={back ? "Back to Group info" : "Close"} className="grid size-9 place-items-center rounded-full text-muted hover:bg-soft hover:text-ink">
          {back ? <ChevronLeftIcon /> : <CloseIcon />}
        </button>
        <h2 className="min-w-0 flex-1 truncate text-sm font-semibold">{title}</h2>
        {action}
      </header>
      {/* on a large screen it shows above the text box */}
      {error && (
        <p role="alert" className="shrink-0 bg-red-50 px-5 py-2.5 text-sm text-red-700 xl:hidden">
          {error}
        </p>
      )}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</div>
    </aside>
  );
}

/** One line of a panel that can be pressed. */
export const panelRow = "flex w-full items-center gap-3 px-5 py-3 text-left text-sm hover:bg-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand";

export const panelInput = "block w-full rounded-xl bg-soft px-3.5 py-2.5 text-base text-ink placeholder:text-muted focus:outline-2 focus:outline-brand sm:text-sm";

/** A line with an on / off switch. */
export function SwitchRow({ icon, label, hint, on, onToggle, className = panelRow }: { icon?: React.ReactNode; label: string; hint?: string; on: boolean; onToggle: () => void; className?: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onToggle} className={className}>
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
      <span aria-hidden className={cn("relative h-5 w-9 shrink-0 rounded-full transition", on ? "bg-brand-purple" : "bg-black/20 dark:bg-white/20")}>
        <span className={cn("absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow transition", on && "translate-x-4")} />
      </span>
    </button>
  );
}
