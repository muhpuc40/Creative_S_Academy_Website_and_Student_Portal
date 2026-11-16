"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AllCoursesDrawer, AllCoursesMenu, CombosMenu } from "./AllCoursesMenu";
import { SearchBox } from "./search/SearchBox";
import { Logo } from "@/components/shared/Logo";
import { Container } from "@/components/ui/Container";
import { Button, LinkButton } from "@/components/ui/Button";
import { ChevronDownIcon, CloseIcon, GridIcon, SearchIcon } from "@/components/ui/Icons";
import { useSiteUI } from "@/components/site/SiteUIProvider";
import { routes } from "@/config/site";
import { useOverlay } from "@/hooks/useOverlay";
import { useSignedIn } from "@/hooks/useSignedIn";
import { cn } from "@/lib/format";
import type { CategoryWithCourses } from "@/lib/api/courses";
import type { ComboCard } from "@/types/api";

/**
 * Public website navbar (the student dashboard has its own topbar).
 * - Always white; gets a shadow once you scroll.
 * - Hides on scroll down, comes back on scroll up.
 * - Search (phones: slides down from the top), "All courses" and "Combos" (desktop: a full-width
 *   menu each; phones / tablets: one sidebar from the left with the categories, then the combos)
 *   and Login (sidebar from the right).
 * - Sets data-nav-hidden on <html> while hidden, so sticky parts of a page can move
 *   up into its place (see the sticky-under-nav utility in globals.css).
 */
export function SiteNavbar({ groups, combos }: { groups: CategoryWithCourses[]; combos: ComboCard[] }) {
  const { openLogin } = useSiteUI();
  const signedIn = useSignedIn();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState<"courses" | "combos" | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const menuOpen = menu !== null;
  const toggleMenu = (which: "courses" | "combos") => {
    setMenu((open) => (open === which ? null : which));
    setSearchOpen(false);
  };

  const categories = groups.map((g) => g.category);
  const onCombos = usePathname().startsWith(routes.combos);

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
  const closeMenu = useCallback(() => setMenu(null), []);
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
                setMenu(null);
              }}
              aria-label={searchOpen ? "Close search" : "Search courses"}
              aria-expanded={searchOpen}
              className={cn("grid size-10 place-items-center rounded-full hover:bg-soft md:hidden", searchOpen ? "bg-soft text-brand" : "text-ink")}
            >
              {searchOpen ? <CloseIcon /> : <SearchIcon />}
            </button>

            <button
              type="button"
              onClick={() => toggleMenu("courses")}
              aria-expanded={menu === "courses"}
              aria-label="All courses"
              className={pill(menu === "courses")}
            >
              <GridIcon className="size-4 sm:hidden" />
              <span className="hidden sm:inline">All courses</span>
              <ChevronDownIcon className={cn("hidden size-4 transition sm:block", menu === "courses" && "rotate-180")} />
            </button>

            {/* desktop only: on phones / tablets the combos are in the "All courses" sidebar */}
            {combos.length > 0 && (
              <button
                type="button"
                onClick={() => toggleMenu("combos")}
                aria-expanded={menu === "combos"}
                className={cn(pill(menu === "combos" || (onCombos && !menuOpen)), "hidden lg:flex")}
              >
                Combos
                <ChevronDownIcon className={cn("size-4 transition", menu === "combos" && "rotate-180")} />
              </button>
            )}

            {signedIn ? (
              <LinkButton href={routes.dashboard} size="sm" className="h-10 px-5">
                Dashboard
              </LinkButton>
            ) : (
              <Button size="sm" onClick={() => openLogin()} className="h-10 px-5">
                Login
              </Button>
            )}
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

        {/* desktop: full-width menus under the navbar (hidden below lg) */}
        {menu === "courses" && <AllCoursesMenu groups={groups} onClose={closeMenu} />}
        {menu === "combos" && <CombosMenu combos={combos} onClose={closeMenu} />}
      </header>

      {/* desktop menu backdrop */}
      {menuOpen && <div className="fixed inset-0 z-40 hidden bg-ink/40 lg:block" onClick={closeMenu} aria-hidden />}
      {/* phones / tablets: "All courses" is a sidebar from the left (categories, then combos) */}
      {menu === "courses" && <AllCoursesDrawer groups={groups} combos={combos} onClose={closeMenu} />}
      {/* phones: dim the page behind the search; tapping anywhere on it closes the search */}
      {searchOpen && <div className="fixed inset-0 z-40 bg-ink/30 md:hidden" onClick={closeSearch} aria-hidden />}
    </>
  );
}

/** "All courses" and "Combos": the same pill, highlighted while open / on that page. */
const pill = (active: boolean) =>
  cn(
    "flex h-10 items-center gap-2 rounded-full border px-3 text-sm font-semibold transition sm:px-4",
    active ? "border-brand bg-soft text-brand" : "border-line bg-white text-ink hover:border-brand/40 hover:text-brand",
  );
