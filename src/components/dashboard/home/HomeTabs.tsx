"use client";

import { useId, useMemo, useState } from "react";
import { LinkButton } from "@/components/ui/Button";
import { routes } from "@/config/site";
import { cn } from "@/lib/format";
import type { DashboardCourse } from "@/types/learn";
import { AssignmentList, ExamList, type AssignmentRow, type ExamRow } from "./AgendaList";
import { CourseCard } from "./CourseCard";
import { MiniCalendar, type CalendarMark } from "./MiniCalendar";

type Tab = "progress" | "exams" | "assignments";

const LEGEND: Record<Tab, string> = { progress: "Live class", exams: "Exam", assignments: "Assignment due" };

/**
 * The home page's tabs: In progress (courses + their live classes), Exams, Assignments. A tab with
 * nothing in it is left out (In progress always shows). The calendar marks the open tab's dates.
 * Certificates: a 4th tab, later.
 */
export function HomeTabs({ courses }: { courses: DashboardCourse[] }) {
  const id = useId();
  const [tab, setTab] = useState<Tab>("progress");
  // "late" on assignments is worked out once, when the page opens
  const [now] = useState(() => Date.now());

  const inProgress = courses.filter((c) => !c.enrollment.completed_at);
  const { exams, assignments } = useMemo(() => {
    const course = (c: DashboardCourse) => ({ title: c.course.title, slug: c.course.slug });
    const time = (value: string) => new Date(value).getTime();
    return {
      exams: courses.flatMap((c) => c.exams.map((e): ExamRow => ({ ...e, course: course(c) }))).sort((a, b) => time(a.starts_at) - time(b.starts_at)),
      assignments: courses
        .flatMap((c) => c.assignments.map((a): AssignmentRow => ({ ...a, course: course(c) })))
        .sort((a, b) => time(a.due_at) - time(b.due_at)),
    };
  }, [courses]);

  const tabs: { key: Tab; label: string; count: number | null }[] = [
    { key: "progress", label: "In progress", count: null },
    ...(exams.length ? [{ key: "exams" as const, label: "Exams", count: exams.length }] : []),
    ...(assignments.length ? [{ key: "assignments" as const, label: "Assignments", count: assignments.length }] : []),
  ];

  const marks: CalendarMark[] =
    tab === "exams"
      ? exams.map((e) => ({ at: e.starts_at, title: e.title }))
      : tab === "assignments"
        ? assignments.map((a) => ({ at: a.due_at, title: `${a.title} (due)` }))
        : inProgress.flatMap((c) => c.classes.map((cls) => ({ at: cls.starts_at, title: cls.title })));

  return (
    <div>
      <div role="tablist" aria-label="Your learning" className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0">
        {tabs.map(({ key, label, count }) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`${id}-${key}`}
            aria-selected={tab === key}
            aria-controls={`${id}-panel`}
            onClick={() => setTab(key)}
            className={cn(
              "-mb-px flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition",
              tab === key ? "border-brand-purple text-brand-purple" : "border-transparent text-muted hover:text-ink",
            )}
          >
            {label}
            {count !== null && (
              <span className={cn("rounded-full px-2 py-0.5 text-xs", tab === key ? "bg-brand-purple text-white" : "bg-soft text-muted ring-1 ring-inset ring-line")}>{count}</span>
            )}
          </button>
        ))}
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${tab}`} className="min-w-0">
          {tab === "exams" ? (
            <ExamList rows={exams} />
          ) : tab === "assignments" ? (
            <AssignmentList rows={assignments} now={now} />
          ) : inProgress.length ? (
            <div className="space-y-4">
              {inProgress.map((c) => (
                <CourseCard key={c.enrollment.id} data={c} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-line bg-surface p-8 text-center">
              <p className="font-semibold text-ink">You&apos;ve completed all your courses</p>
              <p className="mt-1 text-sm text-muted">Ready for the next one?</p>
              <LinkButton href={routes.courses} size="sm" className="mt-4">
                Browse courses
              </LinkButton>
            </div>
          )}
        </div>

        {/* right of the list; stays in view while the list scrolls. On a phone: below the list */}
        <div className="lg:sticky lg:top-4">
          <MiniCalendar marks={marks} legend={LEGEND[tab]} />
        </div>
      </div>
    </div>
  );
}
