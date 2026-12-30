"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { CloseIcon } from "@/components/ui/Icons";
import { UnreadChats } from "@/components/chat/UnreadChats";
import { LogoutButton } from "./LogoutButton";
import { activeNavItem, dashboardNav } from "@/config/dashboard";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/format";

type Props = {
  /** Mobile only: the sidebar is a drawer. */
  open: boolean;
  onClose: () => void;
};

/** Dark sidebar of the student dashboard. Fixed on desktop, a drawer on phones. */
export function DashboardSidebar({ open, onClose }: Props) {
  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-night/50 lg:hidden" onClick={onClose} aria-hidden />}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line bg-surface text-ink transition-transform duration-300 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
        aria-label="Dashboard"
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Link href="/dashboard" className="flex items-center gap-2.5" onClick={onClose}>
            <Image src="/icon-192.png" alt="" width={36} height={36} className="rounded-lg" />
            <span className="font-heading text-sm font-semibold leading-tight">
              {siteConfig.name}
              <span className="block text-xs font-normal text-muted">Student panel</span>
            </span>
          </Link>
          <button type="button" onClick={onClose} aria-label="Close menu" className="grid size-9 place-items-center rounded-lg text-muted hover:bg-soft hover:text-ink lg:hidden">
            <CloseIcon />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {/* pages with an order number in the URL (/dashboard/payments/CSA-2611-0001) only know the path at request time:
              the links show at once, the highlight of the current one follows */}
          <Suspense fallback={<NavLinks activeHref={null} onClose={onClose} />}>
            <ActiveNavLinks onClose={onClose} />
          </Suspense>
        </nav>

        <div className="border-t border-line p-3">
          <LogoutButton />
        </div>
      </aside>
    </>
  );
}

function ActiveNavLinks({ onClose }: { onClose: () => void }) {
  return <NavLinks activeHref={activeNavItem(usePathname())?.href ?? null} onClose={onClose} />;
}

function NavLinks({ activeHref, onClose }: { activeHref: string | null; onClose: () => void }) {
  return (
    <ul className="space-y-1">
      {dashboardNav.map((item) => {
        const Icon = item.icon;
        const isActive = item.href === activeHref;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onClose}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                isActive ? "bg-brand-gradient text-white shadow-lg shadow-brand/30" : "text-muted hover:bg-soft hover:text-ink",
              )}
            >
              <Icon className="size-5" /> {item.label}
              {item.href === "/dashboard/live-chat" && <UnreadChats active={isActive} />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
