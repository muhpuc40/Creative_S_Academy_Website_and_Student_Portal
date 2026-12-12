"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { GlobeIcon, MenuIcon } from "@/components/ui/Icons";
import { dashboardPageTitle } from "@/config/dashboard";
import { ThemeToggle } from "./ThemeToggle";

/** Round icon button of the topbar (the website link and the notification bell share the look). */
export const topbarIconButton =
  "grid size-10 place-items-center rounded-full text-muted transition hover:bg-soft hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

/** Top bar of the student dashboard: page title, website link, notification bell and the student's avatar. */
export function DashboardTopbar({ onMenu, account, notifications }: { onMenu: () => void; account: React.ReactNode; notifications: React.ReactNode }) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-surface px-4 sm:px-6 lg:left-64">
      <button type="button" onClick={onMenu} aria-label="Open menu" className="grid size-10 place-items-center rounded-lg text-ink hover:bg-soft lg:hidden">
        <MenuIcon />
      </button>

      <h1 className="truncate text-lg font-semibold text-ink">
        {/* pages with an order number in the URL (/dashboard/payments/CSA-2611-0001) only know the path at request time */}
        <Suspense fallback="Dashboard">
          <PageName />
        </Suspense>
      </h1>

      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <ThemeToggle />
        <Link href="/" title="Visit website" aria-label="Visit website" className={topbarIconButton}>
          <GlobeIcon className="size-5" />
        </Link>
        {notifications}
        <span className="mx-1 hidden h-6 w-px bg-line sm:block" aria-hidden />
        {account}
      </div>
    </header>
  );
}

function PageName() {
  return dashboardPageTitle(usePathname());
}
