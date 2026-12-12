// Words and colours for the course pages (lock reasons, item types, result and attendance states).
import { formatDateTime } from "@/lib/format";
import type { AttendanceStatus, ItemType } from "@/types/learn";

type Badge = { label: string; className: string };

const green = "bg-green-50 text-green-700 ring-green-600/20";
const amber = "bg-amber-50 text-amber-800 ring-amber-600/20";
const blue = "bg-blue-50 text-blue-700 ring-blue-600/20";
const grey = "bg-slate-100 text-slate-600 ring-slate-500/20";
const red = "bg-red-50 text-red-700 ring-red-600/20";

export const itemTypeLabel: Record<ItemType, string> = {
  recorded: "Video",
  live: "Live class",
  exam: "Exam",
  assignment: "Assignment",
  resources: "Resource",
};

/** Why an item is locked, in words. */
export function lockMessage(reason: string | null, availableAt?: string | null): string {
  switch (reason) {
    case "payment_locked":
      return "Pay your next installment to unlock this module.";
    case "previous_incomplete":
      return "Finish the previous video first. Videos open one by one, in order.";
    case "not_released": {
      const when = formatDateTime(availableAt ?? null);
      return when ? `This video opens on ${when}.` : "This video isn't released yet.";
    }
    case "access_expired":
      return "Your access to this course has ended. Renew it to open videos, recordings and resources again.";
    case "not_enrolled":
      return "You aren't enrolled in this course.";
    default:
      return "This isn't available right now.";
  }
}

/** The same, in a few words (item lists). */
export function lockShort(reason: string | null, availableAt?: string | null): string {
  switch (reason) {
    case "payment_locked":
      return "Locked until the next installment is paid";
    case "previous_incomplete":
      return "Opens after the previous video";
    case "not_released": {
      const when = formatDateTime(availableAt ?? null);
      return when ? `Opens ${when}` : "Not released yet";
    }
    case "access_expired":
      return "Access ended";
    default:
      return "Not available";
  }
}

/** Live class platforms (Laravel's LivePlatform: meet | zoom | discord | other). */
export function platformName(platform: string | null): string | null {
  const names: Record<string, string> = { meet: "Google Meet", zoom: "Zoom", discord: "Discord" };
  return platform ? (names[platform] ?? null) : null;
}

/** Results tab: one exam or assignment. */
export function resultBadge(status: string, type: "exam" | "assignment", published: boolean | null): Badge {
  switch (status) {
    case "graded":
      return type === "exam" && !published ? { label: "Waiting for result", className: blue } : { label: "Marked", className: green };
    case "submitted":
      return type === "exam" ? { label: "Waiting for result", className: blue } : { label: "Submitted", className: blue };
    case "absent":
      return { label: "Absent", className: red };
    case "missed":
      return { label: "Missed", className: grey };
    default:
      return { label: "Not submitted", className: amber };
  }
}

export const attendanceBadge: Record<AttendanceStatus, Badge> = {
  present: { label: "Present", className: green },
  late: { label: "Late", className: amber },
  excused: { label: "Excused", className: blue },
  absent: { label: "Absent", className: red },
  ongoing: { label: "Live now", className: blue },
};

export const doneBadge: Badge = { label: "Completed", className: green };
export const excusedBadge: Badge = { label: "Excused", className: grey };

const dhaka = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", ...options });
const dayFormat = dhaka({ weekday: "short", day: "numeric", month: "short" });
const weekdayFormat = dhaka({ weekday: "short" });
const dayMonthFormat = dhaka({ day: "numeric", month: "short" });
const timeFormat = dhaka({ hour: "numeric", minute: "2-digit", hour12: true });
const keyFormat = dhaka({ year: "numeric", month: "2-digit", day: "2-digit" });

/** ISO time -> "Sat 5 Dec" (Bangladesh time; the same on the server and in the browser). */
export function dayLabel(value: string): string {
  return dayFormat.format(new Date(value));
}

/** ISO time -> "Sat" and "5 Dec" (a date block in a list). */
export function weekday(value: string): string {
  return weekdayFormat.format(new Date(value));
}
export function dayMonth(value: string): string {
  return dayMonthFormat.format(new Date(value));
}

/** ISO time -> "3:45 pm" (Bangladesh time). */
export function timeLabel(value: string): string {
  return timeFormat.format(new Date(value));
}

/** ISO time (or a Date) -> "2026-12-15", its day in Bangladesh (calendar keys). */
const isoDayFormat = dhaka({ year: "numeric", month: "2-digit", day: "2-digit" });
export function dayKey(value: string | Date): string {
  const parts = isoDayFormat.formatToParts(typeof value === "string" ? new Date(value) : value);
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

/** True when two ISO times fall on the same Bangladesh day. */
export function sameDay(a: string, b: string): boolean {
  return keyFormat.format(new Date(a)) === keyFormat.format(new Date(b));
}

/** "Sat 5 Dec · 3:00 pm - 4:30 pm" (the end's date is added when it's another day). */
export function timeRange(start: string, end: string | null): string {
  const from = `${dayLabel(start)} · ${timeLabel(start)}`;
  if (!end) return from;
  return `${from} - ${sameDay(start, end) ? timeLabel(end) : `${dayLabel(end)} · ${timeLabel(end)}`}`;
}

/** 754 -> "12:34", 3725 -> "1:02:05" */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rest = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${rest}` : `${m}:${rest}`;
}

/** 15_300_000 bytes -> "14.6 MB" */
export function fileSize(bytes: number | null): string {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** Marks without trailing zeros: 42 -> "42", 17.5 -> "17.5" */
export function marks(value: number | null): string {
  return value === null ? "–" : String(Math.round(value * 100) / 100);
}
