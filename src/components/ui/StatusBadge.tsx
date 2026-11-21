import { badgeClass } from "@/lib/student/labels";
import { cn } from "@/lib/format";

/** A small coloured pill: { label, className } from lib/student/labels.ts. */
export function StatusBadge({ badge }: { badge: { label: string; className: string } }) {
  return <span className={cn(badgeClass, badge.className)}>{badge.label}</span>;
}
