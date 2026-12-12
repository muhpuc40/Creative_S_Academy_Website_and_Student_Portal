import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ListSkeleton, LoadError } from "@/components/dashboard/common/PageTitle";
import { Card, Empty, percentText } from "@/components/dashboard/learn/bits";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { routes } from "@/config/site";
import { attendanceBadge, dayMonth, timeLabel, weekday } from "@/lib/learn/labels";
import { getLearnPage, validSlug } from "@/lib/learn/server";
import type { Attendance } from "@/types/learn";

/** /dashboard/courses/{slug}/attendance : the live classes held so far and whether I attended. */
export const metadata = { title: "Attendance" };

export default function CourseAttendancePage({ params }: PageProps<"/dashboard/courses/[slug]/attendance">) {
  return (
    <Suspense fallback={<ListSkeleton rows={3} />}>
      <AttendanceList params={params} />
    </Suspense>
  );
}

async function AttendanceList({ params }: { params: PageProps<"/dashboard/courses/[slug]/attendance">["params"] }) {
  const { slug } = await params;
  if (!validSlug(slug)) notFound();

  const res = await getLearnPage(slug, "attendance");
  if (res.status === 404) notFound();
  if (res.status !== 200) return <LoadError />;
  const { summary, classes } = res.data.data as Attendance;

  if (classes.length === 0) {
    return (
      <Card>
        <Empty>No live classes have taken place yet.</Empty>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        <Stat label="Attendance" value={summary.percent !== null ? percentText(summary.percent) : "–"} wide />
        <Stat label="Present" value={summary.present} />
        <Stat label="Late" value={summary.late} />
        <Stat label="Excused" value={summary.excused} />
        <Stat label="Absent" value={summary.absent} />
      </div>
      <p className="-mt-3 text-xs text-muted">Present and late both count as attended. Excused classes don&apos;t count either way.</p>

      <Card title="Live classes">
        <ul className="divide-y divide-line">
          {classes.map((row) => {
            const body = (
              <>
                <span className="w-16 shrink-0 text-center">
                  <span className="block text-xs font-medium uppercase text-muted">{weekday(row.starts_at)}</span>
                  <span className="block text-sm font-bold text-ink">{dayMonth(row.starts_at)}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink">{row.title}</span>
                  <span className="block truncate text-xs text-muted">
                    {timeLabel(row.starts_at)}
                    {row.first_joined_at && <> · joined {timeLabel(row.first_joined_at)}</>}
                    {row.module.title && <> · {row.module.title}</>}
                  </span>
                </span>
                <StatusBadge badge={attendanceBadge[row.status] ?? attendanceBadge.absent} />
              </>
            );
            return (
              <li key={row.class_id}>
                {row.module.id !== null ? (
                  <Link href={routes.learnItem(slug, row.module.id, row.item_id)} className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-3 hover:bg-soft/60">
                    {body}
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 py-3">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}

function Stat({ label, value, wide = false }: { label: string; value: string | number; wide?: boolean }) {
  return (
    <div className={wide ? "col-span-2 rounded-2xl border border-line bg-surface p-5 sm:col-span-1" : "rounded-2xl border border-line bg-surface p-5"}>
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold text-ink">{value}</p>
    </div>
  );
}
