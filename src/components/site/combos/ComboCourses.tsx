import Image from "next/image";
import Link from "next/link";
import { CoursePrice } from "@/components/site/course/CoursePrice";
import { CourseSection } from "@/components/site/course/details/CourseSection";
import { CalendarIcon, UsersIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";
import { cn, formatDate } from "@/lib/format";
import type { CourseCard } from "@/types/api";

/** "What's inside": every course of the combo, each with a link to its full page. */
export function ComboCourses({ courses }: { courses: CourseCard[] }) {
  return (
    <CourseSection id="courses" title="Courses in this combo" description="Open any course to see its full curriculum, batches and reviews.">
      <ol className="space-y-4">
        {courses.map((course, i) => (
          <li key={course.id}>
            <ComboCourse course={course} number={i + 1} />
          </li>
        ))}
      </ol>
    </CourseSection>
  );
}

function ComboCourse({ course, number }: { course: CourseCard; number: number }) {
  const start = formatDate(course.batch?.start_date ?? null);
  const seatsLeft = course.batch?.seats_left;

  return (
    <article className="group relative flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 transition hover:border-brand/30 hover:shadow-lg hover:shadow-brand/5 sm:flex-row sm:items-center">
      <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl bg-soft sm:w-44">
        {course.thumbnail && <Image src={course.thumbnail} alt="" fill sizes="(min-width: 640px) 176px, 90vw" className="object-cover" />}
        <span className="absolute left-2 top-2 grid size-7 place-items-center rounded-full bg-white text-xs font-bold text-brand-purple shadow">{number}</span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          {course.category && <span className="rounded-full bg-soft px-2.5 py-1 text-brand-purple">{course.category.name}</span>}
          {course.level && <span className="text-muted">{course.level}</span>}
        </div>
        <h3 className="mt-2 text-base font-semibold leading-snug text-ink">
          {/* the whole card opens the course */}
          <Link href={routes.course(course)} className="after:absolute after:inset-0 group-hover:text-brand">
            {course.title}
          </Link>
        </h3>
        {course.batch && (
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
            {start && (
              <span className="inline-flex items-center gap-1">
                <CalendarIcon className="size-3.5" /> {course.batch.name} starts {start}
              </span>
            )}
            {typeof seatsLeft === "number" && (
              <span className={cn("inline-flex items-center gap-1", seatsLeft <= 10 && "font-semibold text-brand")}>
                <UsersIcon className="size-3.5" /> {seatsLeft > 0 ? `${seatsLeft} seats left` : "Batch full"}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line pt-3 sm:block sm:shrink-0 sm:border-0 sm:pt-0 sm:text-right">
        <div>
          <p className="text-xs text-muted">Regular price</p>
          <CoursePrice price={course.price} />
        </div>
        <span className="text-sm font-semibold text-brand-purple sm:mt-2 sm:block">View full course →</span>
      </div>
    </article>
  );
}
