"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { BellIcon, GlobeIcon, MenuIcon } from "@/components/ui/Icons";
import { activeNavItem } from "@/config/dashboard";

/** Round icon button of the topbar (the website link and notifications share the look). */
const iconButton =
  "grid size-10 place-items-center rounded-full text-muted transition hover:bg-soft hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

/** Top bar of the student dashboard: page title, website link, notifications and the student's avatar. */
export function DashboardTopbar({ onMenu, account }: { onMenu: () => void; account: React.ReactNode }) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white px-4 sm:px-6 lg:left-64">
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
        <Link href="/" title="Visit website" aria-label="Visit website" className={iconButton}>
          <GlobeIcon className="size-5" />
        </Link>
        <button type="button" title="Notifications" aria-label="Notifications" className={iconButton}>
          <BellIcon className="size-5" />
        </button>
        <span className="mx-1 hidden h-6 w-px bg-line sm:block" aria-hidden />
        {account}
      </div>
    </header>
  );
}

function PageName() {
  return activeNavItem(usePathname())?.label ?? "Dashboard";
}
