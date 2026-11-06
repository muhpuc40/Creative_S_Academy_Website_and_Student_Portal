import Image from "next/image";
import { Countdown } from "./Countdown";
import { EnrollActions } from "./EnrollActions";
import { PreviewVideo } from "./PreviewVideo";
import { CoursePrice, discountLabel } from "@/components/site/course/CoursePrice";
import { AwardIcon, BookIcon, CalendarIcon, ClipboardIcon, FileIcon, LiveIcon, PlayIcon, UsersIcon } from "@/components/ui/Icons";
import { batchCountdown, formatDuration, plural, seatsTakenPercent, type CourseTotals } from "@/lib/course";
import { cn, formatDate, formatTaka } from "@/lib/format";
import type { CourseDetail } from "@/types/api";

/**
 * The card beside the course (below the hero on phones): preview video, price, the next batch
 * with a countdown and its seats, Enroll / Share, and what the course includes.
 */
export function EnrollCard({ course, totals }: { course: CourseDetail; totals: CourseTotals }) {
  const batch = course.upcoming_batches[0] ?? null;
  const countdown = batch ? batchCountdown(batch) : null;
  const discount = discountLabel(course.price);
  const saving = course.price && course.price.final < course.price.actual ? course.price.actual - course.price.final : 0;
  const firstInstallment = course.payment_plan.length > 1 ? course.payment_plan[0] : null;

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-xl shadow-brand/10">
      {course.preview_video ? (
        <PreviewVideo url={course.preview_video} title={`${course.title}: preview`} thumbnail={course.thumbnail} />
      ) : course.thumbnail ? (
        <div className="relative aspect-video bg-soft">
          <Image src={course.thumbnail} alt={course.title} fill sizes="(min-width: 1024px) 384px, 100vw" className="object-cover" preload />
        </div>
      ) : null}

      <div className="space-y-5 p-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <CoursePrice price={course.price} size="xl" />
            {discount && <span className="rounded-full bg-brand/10 px-2.5 py-1 text-xs font-bold text-brand">{discount}</span>}
          </div>
          {saving > 0 && <p className="mt-1 text-sm font-medium text-green-700">You save {formatTaka(saving)}</p>}
          {firstInstallment && (
            <p className="mt-1 text-sm text-muted">
              Or pay in {course.payment_plan.length} installments, starting with <strong className="text-ink">{formatTaka(firstInstallment.amount)}</strong>
            </p>
          )}
        </div>

        {countdown && <Countdown to={countdown.to} label={countdown.label} />}

        {batch && <NextBatch batch={batch} />}

        <EnrollActions course={course} />

        <Includes totals={totals} />
      </div>
    </div>
  );
}

function NextBatch({ batch }: { batch: CourseDetail["upcoming_batches"][number] }) {
  const taken = seatsTakenPercent(batch);
  const start = formatDate(batch.start_date);
  const fewSeats = batch.seats_left !== null && batch.seats_left <= 10;

  return (
    <div className="space-y-2 text-sm">
      <p className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 font-semibold text-ink">
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-green-500 opacity-60" />
            <span className="relative inline-flex size-2.5 rounded-full bg-green-500" />
          </span>
          {batch.name} is enrolling
        </span>
        {start && (
          <span className="inline-flex items-center gap-1 text-muted">
            <CalendarIcon className="size-4" /> {start}
          </span>
        )}
      </p>
      {taken !== null && batch.seats_left !== null && (
        <div>
          <div className="h-2 overflow-hidden rounded-full bg-soft" aria-hidden>
            <div className="bg-brand-gradient h-full rounded-full" style={{ width: `${Math.max(taken, 4)}%` }} />
          </div>
          <p className={cn("mt-1.5 inline-flex items-center gap-1 text-xs", fewSeats ? "font-semibold text-brand" : "text-muted")}>
            <UsersIcon className="size-3.5" />
            {batch.seats_left > 0 ? `${plural(batch.seats_left, "seat")} left of ${batch.seat_limit}` : "This batch is full"}
          </p>
        </div>
      )}
    </div>
  );
}

function Includes({ totals }: { totals: CourseTotals }) {
  const duration = formatDuration(totals.days);
  const rows = [
    duration && { icon: CalendarIcon, text: `${duration} study plan` },
    totals.modules > 0 && { icon: BookIcon, text: plural(totals.modules, "module") },
    totals.items.live > 0 && { icon: LiveIcon, text: plural(totals.items.live, "live class", "live classes") },
    totals.items.recorded > 0 && { icon: PlayIcon, text: plural(totals.items.recorded, "recorded lesson") },
    totals.items.assignment > 0 && { icon: ClipboardIcon, text: plural(totals.items.assignment, "assignment") },
    totals.items.exam > 0 && { icon: FileIcon, text: plural(totals.items.exam, "exam") },
    { icon: AwardIcon, text: "Certificate when you finish" },
  ].filter((row): row is { icon: typeof CalendarIcon; text: string } => Boolean(row));

  return (
    <div className="border-t border-line pt-4">
      <p className="text-sm font-semibold text-ink">This course includes</p>
      <ul className="mt-3 space-y-2.5">
        {rows.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-3 text-sm text-muted">
            <Icon className="size-4 shrink-0 text-brand-purple" />
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}
