import Image from "next/image";
import Link from "next/link";
import { ItemTypeIcon, ProgressBar, percentText } from "@/components/dashboard/learn/bits";
import { buttonClasses, LinkButton } from "@/components/ui/Button";
import { LiveIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";
import { itemTypeLabel, lockShort, platformName, timeRange } from "@/lib/learn/labels";
import type { DashboardCourse } from "@/types/learn";

const SHOWN_CLASSES = 3;

/**
 * "In progress" card: the course, its progress, then its upcoming live classes (Join when open);
 * with no live class coming, the module it's at and the next thing to do (Get started / Continue).
 */
export function CourseCard({ data }: { data: DashboardCourse }) {
  const { course, batch, enrollment } = data;
  const more = data.classes.length - SHOWN_CLASSES;

  return (
    <article className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex items-start gap-4">
        {course.thumbnail && (
          <Image src={course.thumbnail} alt="" width={64} height={64} className="hidden size-14 shrink-0 rounded-xl object-cover sm:block" />
        )}
        <div className="min-w-0 flex-1">
          {batch.name && <p className="text-xs font-medium text-muted">{batch.name}</p>}
          <Link href={routes.learn(course.slug)} className="text-lg font-semibold text-ink hover:text-brand">
            {course.title}
          </Link>
          <div className="mt-2 flex items-center gap-3">
            <ProgressBar percent={enrollment.progress_percent} className="h-1.5 max-w-56 flex-1" label="Course progress" />
            <span className="text-sm text-muted">{percentText(enrollment.progress_percent)} complete</span>
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {!enrollment.has_access && (
          <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Your access to this course has ended.{" "}
            <Link href={routes.learn(course.slug)} className="font-semibold underline">
              Renew it
            </Link>{" "}
            to open videos and recordings again.
          </p>
        )}

        {data.classes.length > 0 ? (
          <>
            {data.classes.slice(0, SHOWN_CLASSES).map((cls) => (
              <Row
                key={cls.id}
                icon={<LiveIcon className="size-5" />}
                iconClass="bg-red-50 text-red-600"
                title={cls.title}
                line={[timeRange(cls.starts_at, cls.ends_at), platformName(cls.platform)].filter(Boolean).join(" · ")}
                note={cls.can_join_now ? null : cls.join_reason === "too_early" ? "Join opens 15 minutes before the class" : cls.join_reason === "no_link" ? "Link coming soon" : lockShort(cls.join_reason)}
                action={
                  cls.can_join_now ? (
                    <a href={routes.classJoin(cls.id)} target="_blank" rel="noopener" className={buttonClasses("primary", "sm")}>
                      Join class
                    </a>
                  ) : (
                    cls.module.id !== null && (
                      <LinkButton href={routes.learnItem(course.slug, cls.module.id, cls.item_id)} variant="outline" size="sm">
                        View
                      </LinkButton>
                    )
                  )
                }
                live={cls.can_join_now}
              />
            ))}
            {more > 0 && (
              <Link href={routes.learnTab(course.slug, "schedule")} className="inline-block text-sm font-semibold text-brand hover:underline">
                {more} more upcoming live {more === 1 ? "class" : "classes"}
              </Link>
            )}
          </>
        ) : data.continue ? (
          <Row
            icon={<ItemTypeIcon type={data.continue.type} className="size-5" />}
            iconClass="bg-soft text-brand-purple"
            title={data.continue.title}
            line={[itemTypeLabel[data.continue.type], data.continue.module.title].filter(Boolean).join(" · ")}
            action={
              <LinkButton
                href={data.continue.module.id !== null ? routes.learnItem(course.slug, data.continue.module.id, data.continue.id) : routes.learn(course.slug)}
                size="sm"
              >
                {data.started ? "Continue" : "Get started"}
              </LinkButton>
            }
          />
        ) : (
          <Row
            title="You're up to date"
            line="New lessons and classes will show here."
            action={
              <LinkButton href={routes.learn(course.slug)} variant="outline" size="sm">
                Open course
              </LinkButton>
            }
          />
        )}
      </div>
    </article>
  );
}

/** One inner box: icon, two lines, an action on the right (below on a phone). */
function Row({
  icon,
  iconClass,
  title,
  line,
  note,
  action,
  live = false,
}: {
  icon?: React.ReactNode;
  iconClass?: string;
  title: string;
  line: string;
  note?: string | null;
  action: React.ReactNode;
  live?: boolean;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-line bg-page/60 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        {icon && <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${iconClass}`}>{icon}</span>}
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 font-medium text-ink">
            {title}
            {live && (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700">
                <span className="size-1.5 animate-pulse rounded-full bg-red-500" aria-hidden /> Live now
              </span>
            )}
          </p>
          <p className="text-sm text-muted">{line}</p>
          {note && <p className="mt-0.5 text-xs text-muted">{note}</p>}
        </div>
      </div>
      {action && <div className="shrink-0 sm:pl-2">{action}</div>}
    </div>
  );
}
