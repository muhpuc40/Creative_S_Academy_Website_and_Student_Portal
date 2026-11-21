import {
  AwardIcon,
  BookIcon,
  ChartIcon,
  ClipboardIcon,
  HomeIcon,
  SettingsIcon,
  VideoIcon,
  WalletIcon,
} from "@/components/ui/Icons";

// Student dashboard sidebar. Built: Dashboard, My courses, Payments; the others are planned pages.
export const dashboardNav = [
  { label: "Dashboard", href: "/dashboard", icon: HomeIcon },
  { label: "My courses", href: "/dashboard/courses", icon: BookIcon },
  { label: "Live classes", href: "/dashboard/live-classes", icon: VideoIcon },
  { label: "Assignments", href: "/dashboard/assignments", icon: ClipboardIcon },
  { label: "Exams & results", href: "/dashboard/results", icon: ChartIcon },
  { label: "Certificates", href: "/dashboard/certificates", icon: AwardIcon },
  { label: "Payments", href: "/dashboard/payments", icon: WalletIcon },
  { label: "Settings", href: "/dashboard/settings", icon: SettingsIcon },
] as const;

type DashboardNavItem = (typeof dashboardNav)[number];

/** The nav item for the current path (longest match wins, so /dashboard/courses/5 -> "My courses"). */
export function activeNavItem(pathname: string): DashboardNavItem | undefined {
  return [...dashboardNav]
    .sort((a, b) => b.href.length - a.href.length)
    .find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
}
