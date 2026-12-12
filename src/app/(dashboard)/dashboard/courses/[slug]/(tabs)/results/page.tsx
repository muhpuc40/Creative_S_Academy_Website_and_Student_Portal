import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ListSkeleton, LoadError } from "@/components/dashboard/common/PageTitle";
import { Card, Empty, ItemTypeIcon, percentText } from "@/components/dashboard/learn/bits";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { routes } from "@/config/site";
import { formatDateTime } from "@/lib/format";
import { marks, resultBadge } from "@/lib/learn/labels";
import { getLearnPage, validSlug } from "@/lib/learn/server";
import type { Results } from "@/types/learn";

/** /dashboard/courses/{slug}/results : every exam and assignment, with my marks and feedback once they're out. */
export const metadata = { title: "Results" };

export default function CourseResultsPage({ params }: PageProps<"/dashboard/courses/[slug]/results">) {
  return (
    <Suspense fallback={<ListSkeleton rows={3} />}>
      <ResultList params={params} />
    </Suspense>
  );
}

async function ResultList({ params }: { params: PageProps<"/dashboard/courses/[slug]/results">["params"] }) {
  const { slug } = await params;
  if (!validSlug(slug)) notFound();

  const res = await getLearnPage(slug, "results");
  if (res.status === 404) notFound();
  if (res.status !== 200) return <LoadError />;
  const { summary, items } = res.data.data as Results;

  if (items.length === 0) {
    return (
      <Card>
        <Empty>This course has no exams or assignments yet.</Empty>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Marks so far" value={summary.marked > 0 ? `${marks(summary.marks_obtained)} / ${summary.total_marks}` : "–"} />
        <Stat label="Score" value={summary.percent !== null ? percentText(summary.percent) : "–"} />
        <Stat label="Marked" value={`${summary.marked} of ${summary.count}`} />
      </div>

      <Card title="Exams and assignments">
        <ul className="divide-y divide-line">
          {items.map((row) => (
            <li key={`${row.type}-${row.exam_id ?? row.assignment_id}`} className="py-4 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-soft text-brand-purple">
                  <ItemTypeIcon type={row.type} className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  {row.module.id !== null ? (
                    <Link href={routes.learnItem(slug, row.module.id, row.item_id)} className="text-sm font-medium text-ink hover:text-brand hover:underline">
                      {row.title}
                    </Link>
                  ) : (
                    <p className="text-sm font-medium text-ink">{row.title}</p>
                  )}
                  <p className="text-xs text-muted">
                    {row.type === "exam" ? "Exam" : "Assignment"}
                    {row.module.title && <> · {row.module.title}</>}
                    {row.submitted_at && <> · handed in {formatDateTime(row.submitted_at)}</>}
                    {row.is_late && <span className="font-medium text-amber-700"> · late</span>}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  {row.marks_obtained !== null && (
                    <p className="text-sm font-semibold text-ink">
                      {marks(row.marks_obtained)} <span className="font-normal text-muted">/ {row.total_marks}</span>
                    </p>
                  )}
                  <StatusBadge badge={resultBadge(row.status, row.type, row.result_published)} />
                </div>
              </div>
              {row.feedback && <p className="mt-3 whitespace-pre-line rounded-xl bg-soft/60 px-4 py-3 text-sm text-ink/90 sm:ml-12">{row.feedback}</p>}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold text-ink">{value}</p>
    </div>
  );
}
