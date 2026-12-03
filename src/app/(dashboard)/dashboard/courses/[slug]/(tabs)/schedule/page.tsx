import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ListSkeleton, LoadError } from "@/components/dashboard/common/PageTitle";
import { Card, Empty, ItemTypeIcon } from "@/components/dashboard/learn/bits";
import { CheckIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";
import { cn } from "@/lib/format";
import { dayLabel, dayMonth, sameDay, timeLabel, weekday } from "@/lib/learn/labels";
import { getLearnPage, validSlug } from "@/lib/learn/server";
import type { Schedule, ScheduleEvent } from "@/types/learn";

/** /dashboard/courses/{slug}/schedule : the batch's live classes, video releases, exams and assignment deadlines. */
export const metadata = { title: "Schedule" };

export default function CourseSchedulePage({ params }: PageProps<"/dashboard/courses/[slug]/schedule">) {
  return (
    <Suspense fallback={<ListSkeleton rows={3} />}>
      <ScheduleList params={params} />
    </Suspense>
  );
}

async function ScheduleList({ params }: { params: PageProps<"/dashboard/courses/[slug]/schedule">["params"] }) {
  const { slug } = await params;
  if (!validSlug(slug)) notFound();

  const res = await getLearnPage(slug, "schedule");
  if (res.status === 404) notFound();
  if (res.status !== 200) return <LoadError />;
  const schedule = res.data.data as Schedule;

  return (
    <div className="space-y-6">
      <Card title="Upcoming">
        {schedule.upcoming.length === 0 ? <Empty>Nothing scheduled yet. New dates show here as the batch plans them.</Empty> : <Events slug={slug} events={schedule.upcoming} />}
      </Card>
      {schedule.past.length > 0 && (
        <Card title="Past">
          <Events slug={slug} events={schedule.past} past />
        </Card>
      )}
    </div>
  );
}

const what: Record<ScheduleEvent["type"], string> = {
  live: "Live class",
  recorded: "Video",
  exam: "Exam",
  assignment: "Assignment",
};

/** "3:00 pm - 4:30 pm" for classes and exams, "due 9:00 pm" for assignments, "opens 9:00 am" for videos. */
function when(e: ScheduleEvent): string {
  if (e.type === "assignment") return `due ${timeLabel(e.ends_at ?? e.starts_at)}`;
  if (e.type === "recorded") return `opens ${timeLabel(e.starts_at)}`;
  if (e.ends_at && !sameDay(e.starts_at, e.ends_at)) return `${timeLabel(e.starts_at)} - ${dayLabel(e.ends_at)}, ${timeLabel(e.ends_at)}`;
  return e.ends_at ? `${timeLabel(e.starts_at)} - ${timeLabel(e.ends_at)}` : timeLabel(e.starts_at);
}

function Events({ slug, events, past = false }: { slug: string; events: ScheduleEvent[]; past?: boolean }) {
  return (
    <ul className="divide-y divide-line">
      {events.map((e) => {
        // an assignment is listed on its due date
        const date = e.type === "assignment" && e.ends_at ? e.ends_at : e.starts_at;
        const cancelled = e.status === "cancelled";
        const href = e.module.id !== null ? routes.learnItem(slug, e.module.id, e.item_id) : null;
        const body = (
          <>
            <span className="w-16 shrink-0 text-center">
              <span className="block text-xs font-medium uppercase text-muted">{weekday(date)}</span>
              <span className="block text-sm font-bold text-ink">{dayMonth(date)}</span>
            </span>
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-soft text-brand-purple">
              <ItemTypeIcon type={e.type} className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className={cn("block truncate text-sm font-medium", cancelled ? "text-muted line-through" : "text-ink")}>{e.title}</span>
              <span className="block truncate text-xs text-muted">
                {what[e.type]} · {when(e)}
                {e.module.title && <> · {e.module.title}</>}
              </span>
            </span>
            {cancelled ? (
              <span className="shrink-0 text-xs font-medium text-muted">Cancelled</span>
            ) : e.status === "rescheduled" ? (
              <span className="shrink-0 text-xs font-medium text-amber-700">Rescheduled</span>
            ) : e.done ? (
              <CheckIcon className="size-4 shrink-0 text-green-600" strokeWidth={3} aria-label="Done" />
            ) : null}
          </>
        );

        return (
          <li key={`${e.type}-${e.class_id ?? e.exam_id ?? e.assignment_id ?? e.item_id}`} className={past ? "opacity-80" : undefined}>
            {href ? (
              <Link href={href} className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-3 hover:bg-soft/60">
                {body}
              </Link>
            ) : (
              <div className="flex items-center gap-3 py-3">{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
