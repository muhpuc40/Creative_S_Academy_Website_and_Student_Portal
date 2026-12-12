"use client";

import { useCallback, useState } from "react";
import { DashboardSidebar } from "./DashboardSidebar";
import { DashboardTopbar } from "./DashboardTopbar";
import { PageScrollbar } from "@/components/shared/PageScrollbar";
import { useOverlay } from "@/hooks/useOverlay";

/**
 * Sidebar + topbar frame of the student dashboard. Completely separate from the website navbar/footer.
 * `account` is the signed-in student's badge and `notifications` the bell, for the topbar (server
 * components, streamed in).
 */
export function DashboardShell({ account, notifications, children }: { account: React.ReactNode; notifications: React.ReactNode; children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  useOverlay(menuOpen, closeMenu); // phones: the sidebar is a drawer

  return (
    // .student-panel: the light/dark theme applies inside it only (globals.css)
    <div className="student-panel text-ink">
      <DashboardSidebar open={menuOpen} onClose={closeMenu} />
      <DashboardTopbar onMenu={() => setMenuOpen(true)} account={account} notifications={notifications} />
      {/* same scroll setup as the website: the page scrolls behind the fixed topbar (64px) */}
      <div id="page-scroll" className="page-scroll bg-page pt-16 [--nav-h:4rem] lg:pl-64">
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
      <PageScrollbar />
    </div>
  );
}
