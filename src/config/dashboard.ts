import { AwardIcon, BookIcon, ChatIcon, HomeIcon, MessagesIcon, SettingsIcon, WalletIcon } from "@/components/ui/Icons";

// Student dashboard sidebar: only pages that exist (a link to a missing page would show "not found").
// Add each planned page here when it is built: live classes, assignments, exams & results
// (the icons are already in components/ui/Icons).
export const dashboardNav = [
  { label: "Dashboard", href: "/dashboard", icon: HomeIcon },
  { label: "My courses", href: "/dashboard/courses", icon: BookIcon },
  { label: "Live chat", href: "/dashboard/live-chat", icon: MessagesIcon },
  { label: "Certificates", href: "/dashboard/certificates", icon: AwardIcon },
  { label: "Payments", href: "/dashboard/payments", icon: WalletIcon },
  { label: "Support", href: "/dashboard/support", icon: ChatIcon },
  { label: "Settings", href: "/dashboard/settings", icon: SettingsIcon },
] as const;

type DashboardNavItem = (typeof dashboardNav)[number];

/**
 * The nav item for the current path (longest match wins, so /dashboard/courses/5 -> "My courses").
 * "Dashboard" itself only matches /dashboard, so pages without a sidebar link highlight nothing.
 */
export function activeNavItem(pathname: string): DashboardNavItem | undefined {
  return [...dashboardNav]
    .sort((a, b) => b.href.length - a.href.length)
    .find((item) => pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`)));
}

/** Pages reached from the topbar, not the sidebar. */
const otherPages: Record<string, string> = {
  "/dashboard/notifications": "Notifications",
};

/** The topbar title for the current path. */
export function dashboardPageTitle(pathname: string): string {
  return activeNavItem(pathname)?.label ?? otherPages[pathname] ?? "Dashboard";
}
