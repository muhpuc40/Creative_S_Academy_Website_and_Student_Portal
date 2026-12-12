import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ListSkeleton, LoadError, PageTitle } from "@/components/dashboard/common/PageTitle";
import { ProgressBar } from "@/components/dashboard/learn/bits";
import { RenewButton } from "@/components/dashboard/learn/RenewButton";
import { LinkButton } from "@/components/ui/Button";
import { BookIcon, CalendarIcon, CheckIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";
import { formatDate, formatTaka } from "@/lib/format";
import { studentGet } from "@/lib/student/server";
import type { Enrollment } from "@/types/student";

/**
 * /dashboard/courses : the courses the student is enrolled in (first payment verified, or free),
 * each with its learning progress and a button into the course.
 * Unpaid orders are not here: they are under Payments until their first payment is verified.
 */
export const metadata = { title: "My courses" };

export default function MyCoursesPage() {
  return (
    <div className="space-y-6">
      <PageTitle title="My courses" subtitle="Courses you're enrolled in." />
      <Suspense fallback={<ListSkeleton />}>
        <Courses />
      </Suspense>
    </div>
  );
}

async function Courses() {
  const [enrolledRes, ordersRes] = await Promise.all([studentGet("/enrollments"), studentGet("/orders")]);
  if (enrolledRes.status !== 200) return <LoadError />;
  const enrollments = (enrolledRes.data.data ?? []) as Enrollment[];
  // an order waiting for its first payment: remind them, it isn't a course yet
  // (a renewal order is for a course already here: its card has the "Pay renewal" link)
  const waiting = Array.isArray(ordersRes.data.data)
    ? (ordersRes.data.data as { status: string; items: { is_renewal?: boolean }[] }[]).filter(
        (o) => o.status === "pending" && o.items.some((item) => !item.is_renewal),
      ).length
    : 0;

  return (
    <div className="space-y-4">
      {waiting > 0 && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          You have {waiting === 1 ? "an order" : `${waiting} orders`} waiting for payment. The course shows here once its first payment is verified.{" "}
          <Link href={routes.payments} className="font-semibold underline">
            Go to payments
          </Link>
        </p>
      )}

      {enrollments.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-8 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-soft text-brand">
            <BookIcon className="size-6" />
          </span>
          <p className="mt-3 font-semibold text-ink">No courses yet</p>
          <p className="mt-1 text-sm text-muted">Find a course you like and join its next batch.</p>
          <LinkButton href={routes.courses} className="mt-5">
            Browse courses
          </LinkButton>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {enrollments.map((e) => (
            <li key={e.id}>
              <CourseCard enrollment={e} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CourseCard({ enrollment: e }: { enrollment: Enrollment }) {
  const slug = e.course.slug;
  const home = slug ? routes.learn(slug) : null;
  const progress = e.progress_percent;
  const completed = Boolean(e.completed_at);

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="relative aspect-[16/7] bg-soft">
        {e.course.thumbnail && <Image src={e.course.thumbnail} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />}
        {completed && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-green-600 px-2.5 py-1 text-xs font-semibold text-white shadow">
            <CheckIcon className="size-3.5" strokeWidth={3} /> Completed
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        {home ? (
          <Link href={home} className="font-semibold text-ink hover:text-brand">
            {e.course.title}
          </Link>
        ) : (
          <p className="font-semibold text-ink">{e.course.title}</p>
        )}
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
          <CalendarIcon className="size-4 shrink-0" /> {e.batch.name}
        </p>

        <div className="mt-4">
          <div className="flex justify-between text-xs text-muted">
            <span>{completed ? "Course completed" : progress === 0 ? "Not started yet" : "Your progress"}</span>
            <span className="font-semibold text-ink">{Math.floor(progress)}% complete</span>
          </div>
          <ProgressBar percent={progress} className="mt-1.5" label="Course progress" />
        </div>

        <div className="mt-3 space-y-1.5 text-xs">
          <NextDue enrollment={e} />
          <AccessUntil enrollment={e} />
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
          {home && (
            <LinkButton href={home} size="sm">
              {completed ? "Review course" : progress === 0 ? "Start course" : "Continue"}
            </LinkButton>
          )}
          {slug && (
            <Link href={routes.course({ slug })} className="text-sm font-semibold text-brand hover:underline">
              Course details
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

/** The next installment: "2nd installment due · Pay", or that it's being verified. Nothing once all are paid. */
function NextDue({ enrollment: e }: { enrollment: Enrollment }) {
  const next = e.dues.next;
  if (!next || !e.order_no) return null;

  if (next.status === "pending") {
    return <p className="font-medium text-blue-700">{next.title}: payment being verified</p>;
  }
  return (
    <p className="text-amber-800">
      {next.title} due ({formatTaka(Number(next.amount))}) ·{" "}
      <Link href={routes.order({ order_no: e.order_no })} className="font-semibold underline">
        Pay
      </Link>
    </p>
  );
}

/** Until when the student has access, and renewing it (nothing when access never ends). */
function AccessUntil({ enrollment: e }: { enrollment: Enrollment }) {
  if (!e.access_expires_at) return null;
  const date = formatDate(e.access_expires_at);
  const { renewal } = e;
  // renewing opens 15 days before the end: from then on the date shows in amber
  const ending = renewal.can_renew || renewal.reason === "pending";

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
      <p className={!e.has_access ? "font-medium text-red-700" : ending ? "font-medium text-amber-700" : "text-muted"}>
        {e.has_access ? `Access until ${date}` : `Access ended on ${date}`}
      </p>
      {renewal.reason === "pending" && renewal.pending_order_no ? (
        <Link href={routes.order({ order_no: renewal.pending_order_no })} className="font-semibold text-brand underline">
          Pay renewal
        </Link>
      ) : renewal.can_renew ? (
        <RenewButton enrollmentId={e.id} label="Renew" />
      ) : null}
    </div>
  );
}
