// Small pieces shared by the course pages (no hooks: usable on the server and in the browser).
import Link from "next/link";
import { CheckIcon, ClipboardIcon, FileIcon, LiveIcon, LockIcon, PencilIcon, PlayIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";
import { cn, formatTaka } from "@/lib/format";
import { lockMessage } from "@/lib/learn/labels";
import type { ItemType, LearnItem, Unlock } from "@/types/learn";

/** A thin bar, 0-100. */
export function ProgressBar({ percent, className, label }: { percent: number; className?: string; label?: string }) {
  const value = Math.max(0, Math.min(100, percent));
  return (
    <div
      className={cn("h-2 overflow-hidden rounded-full bg-soft", className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      aria-label={label}
    >
      <div className="bg-brand-gradient h-full rounded-full" style={{ width: `${value}%` }} />
    </div>
  );
}

/** "35%" without trailing zeros (33.33 -> "33%"). */
export function percentText(value: number): string {
  return `${Math.floor(value)}%`;
}

const typeIcons: Record<ItemType, typeof PlayIcon> = {
  recorded: PlayIcon,
  live: LiveIcon,
  exam: PencilIcon,
  assignment: ClipboardIcon,
  resources: FileIcon,
};

export function ItemTypeIcon({ type, className }: { type: ItemType; className?: string }) {
  const Icon = typeIcons[type] ?? FileIcon;
  return <Icon className={className} />;
}

/** The round mark before an item: done (green tick), excused (grey tick), locked, or to do (empty). */
export function ItemMark({ item, className }: { item: Pick<LearnItem, "done" | "excused" | "can_open">; className?: string }) {
  const base = cn("grid size-6 shrink-0 place-items-center rounded-full", className);
  if (item.done) {
    return (
      <span className={cn(base, "bg-green-600 text-white")} title="Completed">
        <CheckIcon className="size-3.5" strokeWidth={3} />
        <span className="sr-only">Completed</span>
      </span>
    );
  }
  if (item.excused) {
    return (
      <span className={cn(base, "bg-slate-200 text-slate-600")} title="Excused">
        <CheckIcon className="size-3.5" strokeWidth={3} />
        <span className="sr-only">Excused</span>
      </span>
    );
  }
  if (!item.can_open) {
    return (
      <span className={cn(base, "bg-slate-100 text-slate-500")} title="Locked">
        <LockIcon className="size-3.5" />
        <span className="sr-only">Locked</span>
      </span>
    );
  }
  return (
    <span className={cn(base, "border-2 border-line bg-surface")}>
      <span className="sr-only">Not done yet</span>
    </span>
  );
}

/** A white box with an optional heading line (title + something on the right). */
export function Card({ title, action, className, children }: { title?: React.ReactNode; action?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("rounded-2xl border border-line bg-surface p-5", className)}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {title && <h3 className="font-semibold text-ink">{title}</h3>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** "Nothing here yet" line inside a card. */
export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl bg-soft/60 px-4 py-6 text-center text-sm text-muted">{children}</p>;
}

/**
 * Modules from `unlock.from_module` on are locked until the next installment is paid:
 * says which installment, and links to the order to pay it (or says it's being verified).
 */
export function UnlockNotice({ unlock, className }: { unlock: NonNullable<Unlock>; className?: string }) {
  const due = unlock.installment;
  const verifying = due.status === "pending";

  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-4", verifying ? "bg-blue-50" : "bg-amber-50", className)}>
      <div className="flex min-w-0 items-start gap-3">
        <LockIcon className={cn("mt-0.5 size-5 shrink-0", verifying ? "text-blue-700" : "text-amber-700")} />
        <p className={cn("text-sm", verifying ? "text-blue-800" : "text-amber-900")}>
          {verifying ? (
            <>
              Your payment for the <strong>{due.title.toLowerCase()}</strong> is being verified. <strong>{unlock.from_module.title}</strong> and
              the modules after it open as soon as it&apos;s verified.
            </>
          ) : (
            <>
              <strong>{unlock.from_module.title}</strong> and the modules after it open when you pay the{" "}
              <strong>{due.title.toLowerCase()}</strong> ({formatTaka(due.amount)}).
            </>
          )}
        </p>
      </div>
      {!verifying && unlock.order_no && (
        <Link
          href={routes.order({ order_no: unlock.order_no })}
          className="bg-brand-gradient inline-flex h-9 shrink-0 items-center rounded-full px-4 text-sm font-semibold text-white"
        >
          Pay now
        </Link>
      )}
    </div>
  );
}

/** One line under an item that can't be opened yet (lists: Content, Resources, the sidebar). */
export function LockLine({ item }: { item: Pick<LearnItem, "reason" | "available_at"> }) {
  return <p className="mt-0.5 text-xs text-muted">{lockMessage(item.reason, item.available_at)}</p>;
}
