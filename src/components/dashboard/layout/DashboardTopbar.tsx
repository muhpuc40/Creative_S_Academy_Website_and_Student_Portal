"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BellIcon, MenuIcon } from "@/components/ui/Icons";
import { activeNavItem } from "@/config/dashboard";

/** Top bar of the student dashboard: page title, notifications and the student's avatar. */
export function DashboardTopbar({ onMenu }: { onMenu: () => void }) {
  const pathname = usePathname();
  const title = activeNavItem(pathname)?.label ?? "Dashboard";

  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white px-4 sm:px-6 lg:left-64">
      <button type="button" onClick={onMenu} aria-label="Open menu" className="grid size-10 place-items-center rounded-lg text-ink hover:bg-soft lg:hidden">
        <MenuIcon />
      </button>

      <h1 className="truncate text-lg font-semibold text-ink">{title}</h1>

      <div className="ml-auto flex items-center gap-2">
        <Link href="/" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-soft hover:text-brand sm:block">
          Visit website
        </Link>
        <button type="button" aria-label="Notifications" className="grid size-10 place-items-center rounded-lg text-ink hover:bg-soft">
          <BellIcon />
        </button>
        {/* TODO(auth): show the logged-in student's name / avatar */}
        <span className="bg-brand-gradient grid size-9 place-items-center rounded-full text-sm font-semibold text-white" aria-label="Your account">
          S
        </span>
      </div>
    </header>
  );
}
