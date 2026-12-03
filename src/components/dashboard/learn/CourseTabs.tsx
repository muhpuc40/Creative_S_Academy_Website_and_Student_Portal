"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { routes } from "@/config/site";
import { cn } from "@/lib/format";

const TABS = [
  { tab: null, label: "Overview" },
  { tab: "content", label: "Content" },
  { tab: "schedule", label: "Schedule" },
  { tab: "results", label: "Results" },
  { tab: "attendance", label: "Attendance" },
  { tab: "resources", label: "Resources" },
] as const;

/** The course pages' tabs. On phones they scroll sideways. */
export function CourseTabs({ slug }: { slug: string }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Course pages" className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex min-w-max gap-1 border-b border-line">
        {TABS.map(({ tab, label }) => {
          const href = tab ? routes.learnTab(slug, tab) : routes.learn(slug);
          const active = pathname === href;
          return (
            <li key={label}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "-mb-px block border-b-2 px-4 py-2.5 text-sm font-semibold transition",
                  active ? "border-brand-purple text-brand-purple" : "border-transparent text-muted hover:text-ink",
                )}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** The same row while the page loads (no links yet). */
export function CourseTabsSkeleton() {
  return (
    <div className="flex gap-1 overflow-hidden border-b border-line" aria-hidden>
      {TABS.map(({ label }) => (
        <span key={label} className="px-4 py-2.5 text-sm font-semibold text-muted/50">
          {label}
        </span>
      ))}
    </div>
  );
}
