import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LoadError } from "@/components/dashboard/common/PageTitle";
import { Empty, ItemTypeIcon } from "@/components/dashboard/learn/bits";
import { ClassroomFrame } from "@/components/dashboard/learn/classroom/ClassroomFrame";
import { AssignmentPanel, ExamPanel, LivePanel, LockNotice, ResourcePanel, VideoPanel, type PanelContext } from "@/components/dashboard/learn/classroom/ItemPanels";
import { ItemPager, type PagerLink } from "@/components/dashboard/learn/classroom/ItemPager";
import { OutlineList } from "@/components/dashboard/learn/OutlineList";
import { ChevronLeftIcon } from "@/components/ui/Icons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { routes } from "@/config/site";
import { doneBadge, excusedBadge, itemTypeLabel } from "@/lib/learn/labels";
import { getLearnPage, getOutline, validSlug } from "@/lib/learn/server";
import { studentGet } from "@/lib/student/server";
import type { AssignmentDetail, ExamDetail, ItemDetail, LearnItem, ModulePage, Outline } from "@/types/learn";

/**
 * /dashboard/courses/{slug}/modules/{moduleId}?item={itemId} : the classroom. The whole course
 * outline on the left (a drawer on smaller screens), one item open on the right: a video, a live
 * class, an exam, an assignment or a resource. Without ?item= it opens the first thing to do.
 */
export const metadata = { title: "Classroom" };

type Props = PageProps<"/dashboard/courses/[slug]/modules/[moduleId]">;

export default function ClassroomPage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<ClassroomSkeleton />}>
      <Classroom params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Classroom({ params, searchParams }: Pick<Props, "params" | "searchParams">) {
  const [{ slug, moduleId }, query] = await Promise.all([params, searchParams]);
  if (!validSlug(slug) || !/^\d{1,10}$/.test(moduleId)) notFound();

  const [outlineRes, moduleRes] = await Promise.all([getOutline(slug), getLearnPage(slug, `modules/${Number(moduleId)}`)]);
  if (outlineRes.status === 404 || moduleRes.status === 404) notFound();
  if (outlineRes.status !== 200 || moduleRes.status !== 200) return <LoadError />;
  const outline = outlineRes.data.data as Outline;
  const current = moduleRes.data.data as ModulePage;

  // ?item=, else the first thing still to do here, else the first item
  const wanted = Number(typeof query.item === "string" ? query.item : NaN);
  const item =
    current.items.find((i) => i.id === wanted) ?? current.items.find((i) => !i.done && !i.excused && i.can_open) ?? current.items[0] ?? null;

  // the whole course in order, for Previous / Next
  const all = outline.stages.flatMap((stage) => stage.modules.flatMap((m) => m.items.map((it) => ({ item: it, moduleId: m.id }))));
  const at = item ? all.findIndex((entry) => entry.item.id === item.id) : -1;
  const pagerLink = (entry: { item: LearnItem; moduleId: number } | undefined): PagerLink | null =>
    entry ? { href: routes.learnItem(slug, entry.moduleId, entry.item.id), title: entry.item.title } : null;
  const previous = at > 0 ? pagerLink(all[at - 1]) : null;
  const next = at >= 0 ? pagerLink(all[at + 1]) : null;
  // videos open one by one: the first earlier video that isn't done is the one to finish
  const blocking =
    item?.reason === "previous_incomplete" ? all.slice(0, Math.max(at, 0)).find((e) => e.item.type === "recorded" && !e.item.done && !e.item.excused) : undefined;

  const ctx: PanelContext = {
    enrollmentId: outline.enrollment.id,
    hasAccess: outline.enrollment.has_access,
    nextHref: next?.href ?? null,
    unlock: current.unlock ?? outline.unlock,
    previousVideo: pagerLink(blocking),
  };

  const sidebar = (
    <div className="space-y-4">
      <BackToCourse slug={slug} title={outline.course.title} />
      <OutlineList slug={slug} outline={outline} current={{ moduleId: current.id, itemId: item?.id ?? null }} />
    </div>
  );

  const top = (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-purple">{current.stage.title}</p>
          <h2 className="text-xl font-bold text-ink sm:text-2xl">{current.title}</h2>
        </div>
        {/* how much of the module is done is in the outline already */}
        {current.week ? <p className="text-sm font-medium text-muted">Week {current.week}</p> : null}
      </div>
      {current.objective && <p className="mt-1 text-sm text-muted">{current.objective}</p>}
    </div>
  );

  return (
    <ClassroomFrame outline={sidebar} top={top}>
      {!item ? (
        <Empty>Nothing has been added to this module yet.</Empty>
      ) : (
        <section key={item.id} className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-soft text-brand-purple">
                <ItemTypeIcon type={item.type} className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-muted">{itemTypeLabel[item.type]}</p>
                <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
              </div>
            </div>
            {showsOwnTick(item, ctx) ? null : item.done ? <StatusBadge badge={doneBadge} /> : item.excused ? <StatusBadge badge={excusedBadge} /> : null}
          </div>
          {item.can_open ? <Panel item={item} ctx={ctx} /> : <LockNotice item={item} ctx={ctx} />}
        </section>
      )}
      <ItemPager previous={previous} next={next} />
    </ClassroomFrame>
  );
}

/** A video player shows "Completed" under itself: then the badge at the top would say it twice. */
function showsOwnTick(item: ItemDetail, ctx: PanelContext): boolean {
  if (!item.can_open || item.excused) return false;
  if (item.type === "recorded") return Boolean(item.video?.has_video);
  if (item.type === "live") return Boolean(item.class?.ended && item.class.has_recording && item.class.status !== "cancelled" && ctx.hasAccess);
  return false;
}

/** "< Course title": back to the course overview. */
function BackToCourse({ slug, title }: { slug: string; title: string }) {
  return (
    <Link href={routes.learn(slug)} className="inline-flex max-w-full items-center gap-1 text-sm font-medium text-muted hover:text-brand">
      <ChevronLeftIcon className="size-4 shrink-0" />
      <span className="truncate">{title}</span>
    </Link>
  );
}

function Panel({ item, ctx }: { item: ItemDetail; ctx: PanelContext }) {
  switch (item.type) {
    case "recorded":
      return <VideoPanel item={item} ctx={ctx} />;
    case "resources":
      return <ResourcePanel item={item} />;
    case "live":
      return <LivePanel item={item} ctx={ctx} />;
    case "exam":
      return item.exam ? (
        <Suspense fallback={<PanelSkeleton />}>
          <ExamLoader item={item} examId={item.exam.id} />
        </Suspense>
      ) : (
        <ExamPanel item={item} detail={null} />
      );
    case "assignment":
      return item.assignment ? (
        <Suspense fallback={<PanelSkeleton />}>
          <AssignmentLoader item={item} assignmentId={item.assignment.id} />
        </Suspense>
      ) : (
        <AssignmentPanel item={item} detail={null} />
      );
    default:
      return null;
  }
}

/** The exam's paper (once it has started), upload rules and my answer: GET exams/{id}. */
async function ExamLoader({ item, examId }: { item: ItemDetail; examId: number }) {
  const res = await studentGet(`/exams/${examId}`);
  return <ExamPanel item={item} detail={res.status === 200 ? (res.data.data as ExamDetail) : null} />;
}

/** The assignment's brief, upload rules and my submission: GET assignments/{id}. */
async function AssignmentLoader({ item, assignmentId }: { item: ItemDetail; assignmentId: number }) {
  const res = await studentGet(`/assignments/${assignmentId}`);
  return <AssignmentPanel item={item} detail={res.status === 200 ? (res.data.data as AssignmentDetail) : null} />;
}

function PanelSkeleton() {
  return <div className="h-48 animate-pulse rounded-2xl bg-soft/60" aria-hidden />;
}

function ClassroomSkeleton() {
  return (
    <div className="xl:grid xl:grid-cols-[19rem_minmax(0,1fr)] xl:gap-6" aria-hidden>
      <div className="hidden space-y-3 xl:block">
        <div className="h-5 w-40 animate-pulse rounded bg-surface" />
        <div className="h-72 animate-pulse rounded-2xl bg-surface" />
      </div>
      <div className="space-y-5">
        <div className="h-14 w-2/3 animate-pulse rounded-xl bg-surface" />
        <div className="aspect-video w-full animate-pulse rounded-2xl bg-surface" />
      </div>
    </div>
  );
}
