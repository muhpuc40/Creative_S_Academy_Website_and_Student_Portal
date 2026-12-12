// Numbers and labels the course pages show, worked out from the API data.
// Nothing here is made up: if the data is not there, the value is 0 / null and the UI hides it.

import type { CourseDetail, CourseItemType } from "@/types/api";

/** Order and names of the lesson kinds (backend: App\Enums\ItemType). */
const ITEM_TYPES: { type: CourseItemType; label: string; one: string }[] = [
  { type: "live", label: "live classes", one: "live class" },
  { type: "recorded", label: "recorded lessons", one: "recorded lesson" },
  { type: "assignment", label: "assignments", one: "assignment" },
  { type: "exam", label: "exams", one: "exam" },
  { type: "resources", label: "resources", one: "resource" },
];

export type CourseTotals = {
  modules: number;
  items: Record<CourseItemType, number>;
  previews: number;
  /** sum of the stages' duration_days */
  days: number;
};

export function courseTotals(course: CourseDetail): CourseTotals {
  const items = { live: 0, recorded: 0, assignment: 0, exam: 0, resources: 0 } satisfies Record<CourseItemType, number>;
  let modules = 0;
  let previews = 0;
  let days = 0;

  for (const stage of course.curriculum) {
    days += stage.duration_days ?? 0;
    for (const mod of stage.modules) {
      modules++;
      previews += mod.previews.length;
      for (const { type } of ITEM_TYPES) items[type] += mod.items[type] ?? 0;
    }
  }
  return { modules, items, previews, days };
}

/** 30 -> "1 month", 45 -> "7 weeks", 120 -> "4 months", 0 -> null */
export function formatDuration(days: number): string | null {
  if (days <= 0) return null;
  if (days >= 28) {
    const months = Math.round(days / 30);
    if (months >= 1 && Math.abs(days - months * 30) <= 7) return plural(months, "month");
  }
  return plural(Math.max(1, Math.round(days / 7)), "week");
}

/** plural(1, "seat") -> "1 seat", plural(3, "live class", "live classes") -> "3 live classes" */
export function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`;
}

/** What one module has, in display order: [{ type: "live", count: 2, label: "live classes" }, ...] */
export function itemSummary(items: Partial<Record<CourseItemType, number>>): { label: string; count: number; type: CourseItemType }[] {
  return ITEM_TYPES.filter(({ type }) => (items[type] ?? 0) > 0).map(({ type, label, one }) => ({
    type,
    count: items[type] ?? 0,
    label: (items[type] ?? 0) === 1 ? one : label,
  }));
}

/** The 11-character video id of a YouTube link (watch, youtu.be, shorts or embed); null for any other link. */
export function youtubeId(url: string): string | null {
  return url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/)?.[1] ?? null;
}

/** A YouTube link becomes its embed URL (so it plays in the page); any other link stays null. */
export function youtubeEmbedUrl(url: string): string | null {
  const id = youtubeId(url);
  return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` : null;
}

/** Plain text for a meta description: one line, at most ~160 characters. */
export function metaDescription(text: string | null, fallback: string): string {
  const clean = (text ?? "").replace(/\s+/g, " ").trim() || fallback;
  return clean.length > 160 ? `${clean.slice(0, 157).trimEnd()}...` : clean;
}

/**
 * What the enroll card counts down to: the last enrollment day (end of that day), or else the
 * batch's first day. The API's dates are days in Bangladesh time. null = nothing to count down to.
 * (The countdown itself runs in the browser, so a cached page never shows a stale number.)
 */
export function batchCountdown(batch: { enroll_last_date: string | null; start_date: string | null }): { to: string; label: string } | null {
  if (batch.enroll_last_date) return { to: `${batch.enroll_last_date}T23:59:59+06:00`, label: "Enrollment closes in" };
  if (batch.start_date) return { to: `${batch.start_date}T00:00:00+06:00`, label: "Batch starts in" };
  return null;
}

/** 35 seats, 12 left -> 66 (% taken). null when the batch has no seat limit. */
export function seatsTakenPercent(batch: { seat_limit: number | null; seats_left: number | null }): number | null {
  if (!batch.seat_limit || batch.seats_left === null) return null;
  return Math.round(((batch.seat_limit - batch.seats_left) / batch.seat_limit) * 100);
}
