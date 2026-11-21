import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ListSkeleton, LoadError, PageTitle } from "@/components/dashboard/common/PageTitle";
import { LinkButton } from "@/components/ui/Button";
import { BookIcon, CalendarIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";
import { formatDate, formatTaka } from "@/lib/format";
import { studentGet } from "@/lib/student/server";
import type { Enrollment } from "@/types/student";

/**
 * /dashboard/courses : the courses the student is enrolled in (first payment verified, or free).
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
  const waiting = Array.isArray(ordersRes.data.data)
    ? (ordersRes.data.data as { status: string }[]).filter((o) => o.status === "pending").length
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
        <div className="rounded-2xl border border-line bg-white p-8 text-center">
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
  const start = formatDate(e.batch.start_date);
  const next = e.dues.next;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white">
      <div className="relative aspect-[16/7] bg-soft">
        {e.course.thumbnail && <Image src={e.course.thumbnail} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="font-semibold text-ink">{e.course.title}</p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
          <CalendarIcon className="size-4" /> {e.batch.name}
          {start && <> · starts {start}</>}
        </p>

        {e.dues.total > 1 && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-muted">
              <span>Installments paid</span>
              <span>
                {e.dues.paid} of {e.dues.total}
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-soft" aria-hidden>
              <div className="bg-brand-gradient h-full rounded-full" style={{ width: `${(e.dues.paid / e.dues.total) * 100}%` }} />
            </div>
          </div>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
          {next && e.order_no ? (
            next.status === "pending" ? (
              <span className="text-xs font-medium text-blue-700">{next.title} is being verified</span>
            ) : (
              <LinkButton href={routes.order({ order_no: e.order_no })} size="sm">
                Pay {next.title.toLowerCase()} · {formatTaka(Number(next.amount))}
              </LinkButton>
            )
          ) : (
            <span className="text-xs font-medium text-green-700">Fully paid</span>
          )}
          {e.course.slug && (
            <Link href={routes.course({ slug: e.course.slug })} className="text-sm font-semibold text-brand hover:underline">
              Course details
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
