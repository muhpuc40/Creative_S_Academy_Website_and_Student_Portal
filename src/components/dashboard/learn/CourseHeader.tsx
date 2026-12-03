import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatDate } from "@/lib/format";
import { doneBadge } from "@/lib/learn/labels";
import type { Outline } from "@/types/learn";
import { ProgressBar, percentText } from "./bits";

/** Top of every course page: course, batch and learning progress (access is on the Overview's "Your access" card). */
export function CourseHeader({ outline }: { outline: Outline }) {
  const { course, batch, enrollment } = outline;
  const progress = outline.progress_percent;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="min-w-0">
          <h2 className="text-2xl font-bold text-ink">{course.title}</h2>
          <p className="mt-1 text-sm text-muted">
            {batch.name}
            {batch.code && <> · {batch.code}</>}
          </p>
        </div>
        <div className="w-full sm:w-64">
          {enrollment.completed_at ? (
            <div className="flex items-center justify-between gap-2 text-sm">
              <StatusBadge badge={doneBadge} />
              <span className="text-muted">on {formatDate(enrollment.completed_at)}</span>
            </div>
          ) : (
            <>
              <div className="flex justify-between text-sm">
                <span className="text-muted">Your progress</span>
                <span className="font-semibold text-ink">{percentText(progress)}</span>
              </div>
              <ProgressBar percent={progress} className="mt-1.5" label="Course progress" />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
