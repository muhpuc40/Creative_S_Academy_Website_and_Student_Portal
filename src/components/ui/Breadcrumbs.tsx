import Link from "next/link";
import { ChevronRightIcon } from "./Icons";
import { cn } from "@/lib/format";

export type Crumb = { label: string; href?: string };

/** Home › Courses › Design. The last crumb is the current page (no link). Pair it with breadcrumbJsonLd(). */
export function Breadcrumbs({ items, tone = "dark", className }: { items: Crumb[]; tone?: "dark" | "light"; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("text-sm", className)}>
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-1">
            {i > 0 && <ChevronRightIcon className={cn("size-3.5", tone === "light" ? "text-white/50" : "text-muted/60")} />}
            {item.href ? (
              <Link href={item.href} className={cn("transition", tone === "light" ? "text-white/70 hover:text-white" : "text-muted hover:text-brand")}>
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className={cn("font-medium", tone === "light" ? "text-white" : "text-ink")}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
