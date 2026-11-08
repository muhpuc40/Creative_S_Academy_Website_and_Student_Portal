"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { Container } from "@/components/ui/Container";
import { routes } from "@/config/site";
import { cn } from "@/lib/format";
import type { Category } from "@/types/api";

/**
 * The category tabs of /courses: a rounded bar in the middle, under the navbar.
 * It sticks while you scroll and moves up when the navbar hides (sticky-under-nav),
 * so the categories are always in reach.
 *
 * Put it first on the page: it takes no room (-mb-12 = its height), it floats over the
 * page header, which leaves space for it (see PageHeader "tabs").
 */
export function CategoryBar({ categories }: { categories: Category[] }) {
  return (
    <div className="sticky-under-nav z-30 -mb-12 h-12 [--sticky-gap:0.75rem]">
      <Container className="flex justify-center">
        {/* the active category comes from ?category=..., which is only known per request */}
        <Suspense fallback={<CategoryTabs categories={categories} active={null} />}>
          <ActiveCategoryTabs categories={categories} />
        </Suspense>
      </Container>
    </div>
  );
}

function ActiveCategoryTabs({ categories }: { categories: Category[] }) {
  const params = useSearchParams();
  // a search (?q=) is not "All courses"
  const active = params.get("category") ?? (params.get("q") ? "" : null);
  return <CategoryTabs categories={categories} active={active} />;
}

/** active: a category slug, null = "All courses", "" = nothing (search results) */
function CategoryTabs({ categories, active }: { categories: Category[]; active: string | null }) {
  const rowRef = useRef<HTMLDivElement>(null);

  const links: { label: string; href: string; key: string | null }[] = [
    { label: "All courses", href: routes.courses, key: null },
    ...categories.map((c) => ({ label: c.name, href: routes.category(c.slug), key: c.slug })),
  ];

  // keep the active tab in view on phones (scroll the row only, never the page)
  useEffect(() => {
    const row = rowRef.current;
    const tab = row?.querySelector<HTMLElement>("[aria-current=page]");
    if (row && tab) row.scrollTo({ left: tab.offsetLeft - row.clientWidth / 2 + tab.offsetWidth / 2, behavior: "smooth" });
  }, [active]);

  return (
    <nav aria-label="Course categories" className="max-w-full overflow-hidden rounded-full border border-line bg-white/95 shadow-lg shadow-brand/10 backdrop-blur">
      <div ref={rowRef} className="no-scrollbar flex h-12 overflow-x-auto px-3">
        {links.map((link) => {
          const current = link.key === active;
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={current ? "page" : undefined}
              className={cn("relative flex shrink-0 items-center px-3 text-sm font-semibold transition", current ? "text-brand" : "text-muted hover:text-ink")}
            >
              {link.label}
              <span className={cn("bg-brand-gradient absolute inset-x-3 bottom-0 h-0.5 rounded-full transition", current ? "opacity-100" : "opacity-0")} />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
