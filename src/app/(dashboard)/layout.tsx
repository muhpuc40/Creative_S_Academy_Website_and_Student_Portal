import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/layout/DashboardShell";

// The student panel is private: never indexed by search engines.
export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | Student panel" },
  robots: { index: false, follow: false },
};

/** Student dashboard shell (sidebar + topbar). TODO(auth): redirect to login when not logged in. */
export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return <DashboardShell>{children}</DashboardShell>;
}
