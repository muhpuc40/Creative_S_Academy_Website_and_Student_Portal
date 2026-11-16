import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountBadge, Badge } from "@/components/dashboard/layout/AccountBadge";
import { DashboardShell } from "@/components/dashboard/layout/DashboardShell";

// The student panel is private: never indexed by search engines.
export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | Student panel" },
  robots: { index: false, follow: false },
};

/**
 * Student dashboard shell (sidebar + topbar).
 * Logged-out visitors never get here: proxy.ts sends them to /login. The badge asks Laravel who
 * the student is (inside <Suspense>, so the shell shows at once) and signs out an expired token.
 */
export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return (
    <DashboardShell
      account={
        <Suspense fallback={<Badge name={null} />}>
          <AccountBadge />
        </Suspense>
      }
    >
      {children}
    </DashboardShell>
  );
}
