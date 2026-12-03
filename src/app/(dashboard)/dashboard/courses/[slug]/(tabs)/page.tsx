import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ListSkeleton, LoadError } from "@/components/dashboard/common/PageTitle";
import { Card, Empty, ItemTypeIcon, ProgressBar, UnlockNotice, percentText } from "@/components/dashboard/learn/bits";
import { RenewButton } from "@/components/dashboard/learn/RenewButton";
import { ClassClock, TimeLeft } from "@/components/dashboard/learn/TimeLeft";
import { buttonClasses, LinkButton } from "@/components/ui/Button";
import { AwardIcon, CheckIcon, LiveIcon, LockIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";
import { formatDate, formatDateTime, formatTaka, initials } from "@/lib/format";
import { itemTypeLabel, lockMessage, platformName, timeRange } from "@/lib/learn/labels";
import { getLearnPage, validSlug } from "@/lib/learn/server";
import type { ItemType, Overview } from "@/types/learn";

/**
 * /dashboard/courses/{slug} : the course home. Where to continue, the next live class, what's due
 * in the next two weeks, the stages with their progress, access and renewal, the batch.
 */
export const metadata = { title: "Course" };

export default function CourseOverviewPage({ params }: PageProps<"/dashboard/courses/[slug]">) {
  return (
    <Suspense fallback={<ListSkeleton rows={3} />}>
      <CourseOverview params={params} />
    </Suspense>
  );
}

async function CourseOverview({ params }: { params: PageProps<"/dashboard/courses/[slug]">["params"] }) {
  const { slug } = await params;
  if (!validSlug(slug)) notFound();

  const res = await getLearnPage(slug, "");
  if (res.status === 404) notFound();
  if (res.status !== 200) return <LoadError />;
  const o = res.data.data as Overview;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="min-w-0 space-y-6 lg:col-span-2">
        {!o.enrollment.has_access && <AccessEnded o={o} />}
        {o.unlock && <UnlockNotice unlock={o.unlock} />}
        <ContinueCard o={o} />
        {o.next_class && <NextClass o={o} />}
        <Deadlines o={o} />
        <Stages o={o} />
      </div>
      <div className="min-w-0 space-y-6">
        <Access o={o} />
        <Counts counts={o.counts} />
        <Batch o={o} />
        {o.learning_outcomes.length > 0 && (
          <Card title="What you'll learn">
            <ul className="space-y-2.5">
              {o.learning_outcomes.map((outcome, i) => (
                <li key={i} className="flex gap-2.5 text-sm text-ink">
                  <CheckIcon className="mt-0.5 size-4 shrink-0 text-green-600" strokeWidth={3} />
                  {outcome}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
}

/** The item to open next ("Start course" before anything is done), or that it's all done. */
function ContinueCard({ o }: { o: Overview }) {
  const slug = o.course.slug;
  const item = o.continue;

  if (o.enrollment.completed_at) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-green-50 p-5">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-full bg-green-600 text-white">
            <AwardIcon className="size-6" />
          </span>
          <div>
            <p className="font-semibold text-ink">You&apos;ve completed this course</p>
            <p className="text-sm text-muted">Finished on {formatDate(o.enrollment.completed_at)}. You can still go back to any lesson.</p>
          </div>
        </div>
        <LinkButton href={routes.learnTab(slug, "content")} variant="outline" size="sm">
          Course content
        </LinkButton>
      </div>
    );
  }

  if (!item || item.module.id === null) {
    return (
      <Card>
        <p className="font-semibold text-ink">You&apos;re all caught up</p>
        <p className="mt-1 text-sm text-muted">Nothing is waiting for you right now. New lessons open as the batch goes on: see the schedule for what&apos;s next.</p>
        <LinkButton href={routes.learnTab(slug, "schedule")} variant="outline" size="sm" className="mt-4">
          View schedule
        </LinkButton>
      </Card>
    );
  }

  const fresh = o.enrollment.progress_percent === 0;
  return (
    <div className="bg-brand-gradient rounded-2xl p-5 text-white sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-white/75">{fresh ? "Start here" : "Continue learning"}</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/15">
            <ItemTypeIcon type={item.type} className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold">{item.title}</p>
            <p className="truncate text-sm text-white/80">
              {itemTypeLabel[item.type]} · {item.module.title}
            </p>
          </div>
        </div>
        <LinkButton href={routes.learnItem(slug, item.module.id, item.id)} variant="white">
          {fresh ? "Start course" : "Continue"}
        </LinkButton>
      </div>
    </div>
  );
}

function NextClass({ o }: { o: Overview }) {
  const cls = o.next_class!;
  const cancelled = cls.status === "cancelled";

  return (
    <Card
      title="Next live class"
      action={
        cls.module.id !== null && (
          <Link href={routes.learnItem(o.course.slug, cls.module.id, cls.item_id)} className="text-sm font-semibold text-brand hover:underline">
            Open
          </Link>
        )
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-red-50 text-red-600">
            <LiveIcon className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="font-medium text-ink">{cls.title}</p>
            <p className="text-sm text-muted">
              {timeRange(cls.starts_at, cls.ends_at)}
              {platformName(cls.platform) && <> · {platformName(cls.platform)}</>}
            </p>
          </div>
        </div>
        {cancelled ? (
          <span className="text-sm font-medium text-muted">Cancelled</span>
        ) : cls.can_join_now ? (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-muted">
              <ClassClock startsAt={cls.starts_at} endsAt={cls.ends_at} />
            </p>
            <a href={routes.classJoin(cls.id)} target="_blank" rel="noopener" className={buttonClasses("primary", "sm")}>
              Join class
            </a>
          </div>
        ) : cls.join_reason === "too_early" ? (
          <p className="text-sm text-muted">
            Join opens in <TimeLeft to={cls.opens_at} refreshAtEnd className="font-semibold text-ink tabular-nums" />
          </p>
        ) : cls.join_reason === "no_link" ? (
          <p className="text-sm text-muted">Link coming soon</p>
        ) : (
          <p className="max-w-xs text-sm text-amber-800">{lockMessage(cls.join_reason)}</p>
        )}
      </div>
    </Card>
  );
}

/** Assignments due and exams starting in the next 14 days, not handed in yet. */
function Deadlines({ o }: { o: Overview }) {
  return (
    <Card title="Coming up" action={<Link href={routes.learnTab(o.course.slug, "schedule")} className="text-sm font-semibold text-brand hover:underline">Full schedule</Link>}>
      {o.deadlines.length === 0 ? (
        <Empty>No exams or assignment deadlines in the next 14 days.</Empty>
      ) : (
        <ul className="divide-y divide-line">
          {o.deadlines.map((d) => (
            <li key={`${d.type}-${d.exam_id ?? d.assignment_id}`}>
              <Link
                href={d.module.id !== null ? routes.learnItem(o.course.slug, d.module.id, d.item_id) : routes.learnTab(o.course.slug, "content")}
                className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-3 hover:bg-soft/60"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-soft text-brand-purple">
                  <ItemTypeIcon type={d.type} className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink">{d.title}</span>
                  <span className="block truncate text-xs text-muted">{d.module.title}</span>
                </span>
                <span className="shrink-0 text-right text-xs">
                  <span className="block font-medium text-ink">{d.type === "exam" ? "Exam starts" : "Due"}</span>
                  <span className="block text-muted">{formatDateTime(d.at)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function Stages({ o }: { o: Overview }) {
  if (o.stages.length === 0) return null;
  const content = routes.learnTab(o.course.slug, "content");

  return (
    <Card title="Course stages" action={<Link href={content} className="text-sm font-semibold text-brand hover:underline">All content</Link>}>
      <ol className="space-y-4">
        {o.stages.map((stage, i) => (
          <li key={stage.id}>
            <Link href={`${content}#stage-${stage.id}`} className="-mx-2 block rounded-lg px-2 py-1.5 hover:bg-soft/60">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="min-w-0 truncate font-medium text-ink">
                  <span className="text-muted">{i + 1}.</span> {stage.title}
                </span>
                <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted">
                  {!stage.can_open && <LockIcon className="size-3.5" aria-label="Locked" />}
                  {stage.done}/{stage.total} · {percentText(stage.percent)}
                </span>
              </div>
              <ProgressBar percent={stage.percent} className="mt-2 h-1.5" label={`${stage.title} progress`} />
            </Link>
          </li>
        ))}
      </ol>
    </Card>
  );
}

/** Until when the student has access, and renewing it. */
function Access({ o }: { o: Overview }) {
  const { enrollment, renewal } = o;
  const expires = enrollment.access_expires_at;
  const ending = renewal.can_renew || renewal.reason === "pending";

  return (
    <Card title="Your access">
      {!expires ? (
        <p className="text-sm text-ink">Lifetime access: this course never locks.</p>
      ) : (
        <div className="space-y-3 text-sm">
          <div>
            {/* amber once renewing is open (the last 15 days), red when it has ended */}
            <p className={!enrollment.has_access ? "font-medium text-red-700" : ending ? "font-medium text-amber-700" : "font-medium text-ink"}>
              {enrollment.has_access ? `Access until ${formatDate(expires)}` : `Access ended on ${formatDate(expires)}`}
            </p>
            <p className="mt-0.5 text-muted">
              {enrollment.has_access ? "Videos, recordings and resources stay open until then." : "Videos, recordings and resources are locked until you renew."}
            </p>
          </div>
          <RenewalInfo o={o} />
        </div>
      )}
      {o.dues.total > 1 && (
        <p className="mt-4 border-t border-line pt-4 text-sm text-muted">
          Installments paid: <span className="font-medium text-ink">{o.dues.paid} of {o.dues.total}</span> ·{" "}
          <Link href={routes.payments} className="font-semibold text-brand hover:underline">
            Payments
          </Link>
        </p>
      )}
    </Card>
  );
}

function RenewalInfo({ o }: { o: Overview }) {
  const { renewal, enrollment } = o;
  const offer = renewal.fee !== null && renewal.days ? `${renewal.days} more days for ${renewal.fee > 0 ? formatTaka(renewal.fee) : "free"}` : null;

  if (renewal.can_renew) {
    return (
      <div className="space-y-2">
        {offer && <p className="text-muted">Renew: {offer}.</p>}
        <RenewButton enrollmentId={enrollment.id} />
      </div>
    );
  }
  if (renewal.reason === "pending" && renewal.pending_order_no) {
    return (
      <p className="text-muted">
        Your renewal order is waiting for payment.{" "}
        <Link href={routes.order({ order_no: renewal.pending_order_no })} className="font-semibold text-brand hover:underline">
          Pay now
        </Link>
      </p>
    );
  }
  if (renewal.reason === "too_early" && renewal.opens_at && offer) {
    return <p className="text-muted">You can renew from {formatDate(renewal.opens_at)} ({offer}).</p>;
  }
  return null;
}

/** A banner when the access period is over. */
function AccessEnded({ o }: { o: Overview }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-red-50 px-5 py-4">
      <p className="text-sm text-red-800">
        Your access ended on <strong>{formatDate(o.enrollment.access_expires_at)}</strong>. Videos, recordings and resources are locked until you renew.
      </p>
      {o.renewal.can_renew && <RenewButton enrollmentId={o.enrollment.id} label="Renew now" />}
    </div>
  );
}

const countOrder: ItemType[] = ["recorded", "live", "exam", "assignment", "resources"];
const countLabels: Record<ItemType, string> = {
  recorded: "Videos",
  live: "Live classes",
  exam: "Exams",
  assignment: "Assignments",
  resources: "Resources",
};

function Counts({ counts }: { counts: Overview["counts"] }) {
  const rows = countOrder.filter((type) => counts[type]?.total > 0);
  if (rows.length === 0) return null;

  return (
    <Card title="In this course">
      <ul className="space-y-3">
        {rows.map((type) => (
          <li key={type} className="flex items-center gap-3 text-sm">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-soft text-brand-purple">
              <ItemTypeIcon type={type} className="size-4" />
            </span>
            <span className="flex-1 text-ink">{countLabels[type]}</span>
            <span className="text-muted">
              <span className="font-semibold text-ink">{counts[type].done}</span> / {counts[type].total} done
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Batch({ o }: { o: Overview }) {
  const { batch } = o;
  const teacher = batch.instructor;

  return (
    <Card title="Your batch">
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-muted">Batch</dt>
          <dd className="text-right font-medium text-ink">
            {batch.name}
            {batch.code && <span className="block text-xs font-normal text-muted">{batch.code}</span>}
          </dd>
        </div>
        {batch.start_date && (
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Started</dt>
            <dd className="font-medium text-ink">{formatDate(batch.start_date)}</dd>
          </div>
        )}
        {batch.approx_end_date && (
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Ends (about)</dt>
            <dd className="font-medium text-ink">{formatDate(batch.approx_end_date)}</dd>
          </div>
        )}
        {o.enrollment.enrolled_at && (
          <div className="flex justify-between gap-3">
            <dt className="text-muted">You joined</dt>
            <dd className="font-medium text-ink">{formatDate(o.enrollment.enrolled_at)}</dd>
          </div>
        )}
      </dl>
      {teacher && (
        <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
          {teacher.avatar ? (
            <Image src={teacher.avatar} alt="" width={44} height={44} className="size-11 rounded-full object-cover" />
          ) : (
            <span className="grid size-11 place-items-center rounded-full bg-soft text-sm font-semibold text-brand-purple">{initials(teacher.name)}</span>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">{teacher.name}</p>
            <p className="truncate text-xs text-muted">{teacher.designation ?? "Instructor"}</p>
          </div>
        </div>
      )}
    </Card>
  );
}
