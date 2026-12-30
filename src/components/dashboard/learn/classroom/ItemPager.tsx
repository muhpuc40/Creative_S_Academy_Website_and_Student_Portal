import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/Icons";

export type PagerLink = { href: string; title: string };

/** Previous / Next item of the course (across modules). */
export function ItemPager({ previous, next }: { previous: PagerLink | null; next: PagerLink | null }) {
  if (!previous && !next) return null;

  return (
    <nav aria-label="Previous and next" className="grid grid-cols-1 gap-3 border-t border-line pt-5 sm:grid-cols-2">
      {previous ? (
        <Link href={previous.href} className="group flex items-center gap-3 rounded-xl border border-line bg-surface p-3 hover:border-brand-purple">
          <ChevronLeftIcon className="size-5 shrink-0 text-muted group-hover:text-brand-purple" />
          <span className="min-w-0">
            <span className="block text-xs text-muted">Previous</span>
            <span className="block truncate text-sm font-medium text-ink">{previous.title}</span>
          </span>
        </Link>
      ) : (
        <span className="hidden sm:block" />
      )}
      {next && (
        <Link href={next.href} className="group flex items-center justify-end gap-3 rounded-xl border border-line bg-surface p-3 text-right hover:border-brand-purple">
          <span className="min-w-0">
            <span className="block text-xs text-muted">Next</span>
            <span className="block truncate text-sm font-medium text-ink">{next.title}</span>
          </span>
          <ChevronRightIcon className="size-5 shrink-0 text-muted group-hover:text-brand-purple" />
        </Link>
      )}
    </nav>
  );
}
