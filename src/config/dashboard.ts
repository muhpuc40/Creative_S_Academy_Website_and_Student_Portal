import { BookIcon, HomeIcon, WalletIcon } from "@/components/ui/Icons";

// Student dashboard sidebar: only pages that exist (a link to a missing page would show "not found").
// Add each planned page here when it is built: live classes, assignments, exams & results,
// certificates, settings (the icons are already in components/ui/Icons).
export const dashboardNav = [
  { label: "Dashboard", href: "/dashboard", icon: HomeIcon },
  { label: "My courses", href: "/dashboard/courses", icon: BookIcon },
  { label: "Payments", href: "/dashboard/payments", icon: WalletIcon },
] as const;

type DashboardNavItem = (typeof dashboardNav)[number];

/** The nav item for the current path (longest match wins, so /dashboard/courses/5 -> "My courses"). */
export function activeNavItem(pathname: string): DashboardNavItem | undefined {
  return [...dashboardNav]
    .sort((a, b) => b.href.length - a.href.length)
    .find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
}
