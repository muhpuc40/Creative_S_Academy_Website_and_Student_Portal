import { Suspense } from "react";
import { JoinNotice } from "@/components/dashboard/common/JoinNotice";
import { ListSkeleton, LoadError } from "@/components/dashboard/common/PageTitle";
import { HomeTabs } from "@/components/dashboard/home/HomeTabs";
import { PushPrompt } from "@/components/dashboard/notifications/PushPrompt";
import { LinkButton } from "@/components/ui/Button";
import { routes } from "@/config/site";
import { getCurrentStudent } from "@/lib/auth/session";
import { studentGet } from "@/lib/student/server";
import type { DashboardCourse } from "@/types/learn";

/**
 * /dashboard : the student's home. A greeting, then tabs: In progress (each course with its upcoming
 * live classes, or where to continue), Exams and Assignments, with a calendar of their dates.
 */
export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <div className="space-y-6">
      <Suspense fallback={<Hero greeting="Welcome back" name={null} />}>
        <StudentHero />
      </Suspense>

      {/* a Join link that couldn't open the class comes back here with ?join=reason */}
      <Suspense fallback={null}>
        <JoinNotice searchParams={searchParams} />
      </Suspense>

      {/* asks once per browser to turn on browser notifications */}
      <PushPrompt />

      <Suspense fallback={<ListSkeleton rows={2} />}>
        <Learning />
      </Suspense>
    </div>
  );
}

async function Learning() {
  const res = await studentGet("/dashboard");
  if (res.status !== 200) return <LoadError />;
  const courses = ((res.data.data as { courses?: DashboardCourse[] } | undefined)?.courses ?? []) as DashboardCourse[];

  if (!courses.length) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 text-center">
        <p className="font-semibold text-ink">You haven&apos;t joined a course yet</p>
        <p className="mt-1 text-sm text-muted">Pick a course and batch to start learning with a mentor.</p>
        <LinkButton href={routes.courses} size="sm" className="mt-4">
          Browse courses
        </LinkButton>
      </div>
    );
  }
  return <HomeTabs courses={courses} />;
}

async function StudentHero() {
  const student = await getCurrentStudent();
  return <Hero greeting={greeting(new Date())} name={student?.name ?? null} />;
}

/** Good morning (5-11), good afternoon (12-16), good evening (17-4), by the clock in Bangladesh. */
function greeting(now: Date): string {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", hour: "numeric", hourCycle: "h23" }).format(now));
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  return "Good evening";
}

function Hero({ greeting, name }: { greeting: string; name: string | null }) {
  const first = name?.trim().split(/\s+/)[0];
  return (
    <div className="flex items-center justify-between gap-6">
      <div className="min-w-0">
        <h2 className="text-2xl font-bold text-ink sm:text-3xl">{first ? `${greeting}, ${first}` : greeting}</h2>
        <p className="mt-1 text-muted">Pick up where you left off: your classes, exams and assignments are below.</p>
      </div>
      {/* illustration (SVG) goes here: give it its own size; the empty slot takes no height */}
      <div aria-hidden className="hidden w-64 shrink-0 lg:block" />
    </div>
  );
}
