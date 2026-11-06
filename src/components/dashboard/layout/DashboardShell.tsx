"use client";

import { useCallback, useState } from "react";
import { DashboardSidebar } from "./DashboardSidebar";
import { DashboardTopbar } from "./DashboardTopbar";
import { PageScrollbar } from "@/components/shared/PageScrollbar";
import { useOverlay } from "@/hooks/useOverlay";

/** Sidebar + topbar frame of the student dashboard. Completely separate from the website navbar/footer. */
export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  useOverlay(menuOpen, closeMenu); // phones: the sidebar is a drawer

  return (
    <>
      <DashboardSidebar open={menuOpen} onClose={closeMenu} />
      <DashboardTopbar onMenu={() => setMenuOpen(true)} />
      {/* same scroll setup as the website: the page scrolls behind the fixed topbar (64px) */}
      <div id="page-scroll" className="page-scroll bg-[#f6f5fa] pt-16 [--nav-h:64px] lg:pl-64">
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
      <PageScrollbar />
    </>
  );
}
