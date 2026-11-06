"use client";

import { useCallback, useEffect, useState } from "react";
import { AllCoursesDrawer, AllCoursesMenu } from "./AllCoursesMenu";
import { SearchBox } from "./search/SearchBox";
import { Logo } from "@/components/shared/Logo";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { ChevronDownIcon, CloseIcon, GridIcon, SearchIcon } from "@/components/ui/Icons";
import { useSiteUI } from "@/components/site/SiteUIProvider";
import { useOverlay } from "@/hooks/useOverlay";
import { cn } from "@/lib/format";
import type { CategoryWithCourses } from "@/lib/api/courses";

/**
 * Public website navbar (the student dashboard has its own topbar).
 * - Always white; gets a shadow once you scroll.
 * - Hides on scroll down, comes back on scroll up.
 * - Search (phones: slides down from the top), "All courses" (desktop: full-width menu,
 *   phones: sidebar from the left) and Login (sidebar from the right).
 * - Sets data-nav-hidden on <html> while hidden, so sticky parts of a page can move
 *   up into its place (see the sticky-under-nav utility in globals.css).
 */
export function SiteNavbar({ groups }: { groups: CategoryWithCourses[] }) {
  const { openLogin } = useSiteUI();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const categories = groups.map((g) => g.category);

  // The page scrolls inside #page-scroll (see app/(site)/layout.tsx), not the window.
  useEffect(() => {
    const box = document.getElementById("page-scroll");
    if (!box) return;
    let lastY = box.scrollTop;
    let ticking = false;

    const update = () => {
      const y = box.scrollTop;
      const delta = y - lastY;
      if (Math.abs(delta) > 6) {
        setHidden(delta > 0 && y > 120);
        lastY = y;
      }
      setScrolled(y > 8);
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    update();
    box.addEventListener("scroll", onScroll, { passive: true });
    return () => box.removeEventListener("scroll", onScroll);
  }, []);

  const isHidden = hidden && !menuOpen && !searchOpen;

  useEffect(() => {
    document.documentElement.toggleAttribute("data-nav-hidden", isHidden);
  }, [isHidden]);

  // the menu: Esc closes it and the page behind does not scroll (the search handles its own Esc)
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  useOverlay(menuOpen, closeMenu);

  const raised = scrolled || menuOpen || searchOpen; // shadow under the navbar

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b border-line bg-white transition-[translate,box-shadow] duration-300",
          isHidden ? "-translate-y-full" : "translate-y-0",
          raised && "shadow-[0_4px_20px_-8px_rgb(26_21_48/0.15)]",
        )}
      >
        <Container className="flex h-16 items-center gap-3 sm:h-[4.5rem] lg:gap-6">
          <Logo />

          <SearchBox categories={categories} className="hidden w-full max-w-sm md:block lg:max-w-md" />

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              // the search ignores "outside" clicks on this button, so this click alone opens / closes it
              data-search-toggle
              onClick={() => {
                setSearchOpen((v) => !v);
                setMenuOpen(false);
              }}
              aria-label={searchOpen ? "Close search" : "Search courses"}
              aria-expanded={searchOpen}
              className={cn("grid size-10 place-items-center rounded-full hover:bg-soft md:hidden", searchOpen ? "bg-soft text-brand" : "text-ink")}
            >
              {searchOpen ? <CloseIcon /> : <SearchIcon />}
            </button>

            <button
              type="button"
              onClick={() => {
                setMenuOpen((v) => !v);
                setSearchOpen(false);
              }}
              aria-expanded={menuOpen}
              aria-label="All courses"
              className={cn(
                "flex h-10 items-center gap-2 rounded-full border px-3 text-sm font-semibold transition sm:px-4",
                menuOpen ? "border-brand bg-soft text-brand" : "border-line bg-white text-ink hover:border-brand/40 hover:text-brand",
              )}
            >
              <GridIcon className="size-4 sm:hidden" />
              <span className="hidden sm:inline">All courses</span>
              <ChevronDownIcon className={cn("hidden size-4 transition sm:block", menuOpen && "rotate-180")} />
            </button>

            <Button size="sm" onClick={openLogin} className="h-10 px-5">
              Login
            </Button>
          </div>
        </Container>

        {/* phones: the search slides down from the top and floats just under the navbar
            (positioned absolutely, so the navbar itself does not grow) */}
        {searchOpen && (
          <div className="absolute inset-x-0 top-full animate-slide-down md:hidden">
            <Container className="pt-2">
              <SearchBox categories={categories} autoFocus onDone={closeSearch} />
            </Container>
          </div>
        )}

        {/* desktop: full-width menu under the navbar (hidden below lg) */}
        {menuOpen && <AllCoursesMenu groups={groups} onClose={closeMenu} />}
      </header>

      {/* desktop menu backdrop */}
      {menuOpen && <div className="fixed inset-0 z-40 hidden bg-ink/40 lg:block" onClick={closeMenu} aria-hidden />}
      {/* phones / tablets: "All courses" is a sidebar from the left */}
      {menuOpen && <AllCoursesDrawer groups={groups} onClose={closeMenu} />}
      {/* phones: dim the page behind the search; tapping anywhere on it closes the search */}
      {searchOpen && <div className="fixed inset-0 z-40 bg-ink/30 md:hidden" onClick={closeSearch} aria-hidden />}
    </>
  );
}
