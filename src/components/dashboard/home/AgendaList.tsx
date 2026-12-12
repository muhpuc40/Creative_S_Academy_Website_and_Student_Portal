import { ItemTypeIcon } from "@/components/dashboard/learn/bits";
import { LinkButton } from "@/components/ui/Button";
import { routes } from "@/config/site";
import { cn } from "@/lib/format";
import { dayMonth, lockShort, timeLabel, weekday } from "@/lib/learn/labels";
import type { AssignmentBlock, DashboardRef, ExamBlock, ItemType } from "@/types/learn";

type Course = { title: string; slug: string };
export type ExamRow = ExamBlock & DashboardRef & { course: Course };
export type AssignmentRow = AssignmentBlock & DashboardRef & { course: Course };

/** Upcoming exams, soonest first: open now -> Start exam; otherwise when it starts. */
export function ExamList({ rows }: { rows: ExamRow[] }) {
  return (
    <ul className="space-y-3">
      {rows.map((exam) => {
        const locked = exam.submit_reason !== null && !["not_open", "closed", "cancelled", "already_submitted"].includes(exam.submit_reason);
        return (
          <Entry
            key={exam.id}
            type="exam"
            at={exam.starts_at}
            row={exam}
            line={`${timeLabel(exam.starts_at)} · ${exam.duration_minutes} min · ${exam.total_marks} marks`}
            badge={exam.can_submit ? { label: "Open now", tone: "green" } : null}
            note={locked ? lockShort(exam.submit_reason) : null}
            button={exam.can_submit ? "Start exam" : "View"}
            primary={exam.can_submit}
          />
        );
      })}
    </ul>
  );
}

/** Open assignments not handed in yet, the nearest deadline first. Past the deadline = late work accepted. */
export function AssignmentList({ rows, now }: { rows: AssignmentRow[]; now: number }) {
  return (
    <ul className="space-y-3">
      {rows.map((work) => {
        const late = new Date(work.due_at).getTime() < now;
        const locked = work.submit_reason !== null && !["not_open", "closed", "graded"].includes(work.submit_reason);
        return (
          <Entry
            key={work.id}
            type="assignment"
            at={work.due_at}
            row={work}
            line={`Due ${timeLabel(work.due_at)} · ${work.total_marks} marks`}
            badge={late ? { label: "Late work accepted", tone: "amber" } : null}
            note={locked ? lockShort(work.submit_reason) : null}
            button={work.can_submit ? "Submit" : "View"}
            primary={work.can_submit}
          />
        );
      })}
    </ul>
  );
}

function Entry({
  type,
  at,
  row,
  line,
  badge,
  note,
  button,
  primary,
}: {
  type: ItemType;
  at: string;
  row: DashboardRef & { course: Course };
  line: string;
  badge: { label: string; tone: "green" | "amber" } | null;
  note: string | null;
  button: string;
  primary: boolean;
}) {
  const href = row.module.id !== null ? routes.learnItem(row.course.slug, row.module.id, row.item_id) : routes.learn(row.course.slug);
  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:p-5">
      <div className="flex min-w-0 flex-1 items-start gap-4">
        {/* the date, like a page of a desk calendar */}
        <span className="w-14 shrink-0 rounded-xl bg-soft py-2 text-center">
          <span className="block text-xs font-medium text-muted">{weekday(at)}</span>
          <span className="block text-sm font-semibold text-ink">{dayMonth(at)}</span>
        </span>
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 font-medium text-ink">
            <ItemTypeIcon type={type} className="size-4 text-brand-purple" />
            {row.title}
            {badge && (
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-semibold",
                  badge.tone === "green" ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-800",
                )}
              >
                {badge.label}
              </span>
            )}
          </p>
          <p className="text-sm text-muted">{[row.course.title, row.module.title].filter(Boolean).join(" · ")}</p>
          <p className="text-sm text-muted">{line}</p>
          {note && <p className="mt-0.5 text-xs text-amber-800">{note}</p>}
        </div>
      </div>
      <LinkButton href={href} variant={primary ? "primary" : "outline"} size="sm" className="self-start sm:self-center">
        {button}
      </LinkButton>
    </li>
  );
}
