import Image from "next/image";
import Link from "next/link";
import { CoursePrice, discountLabel } from "./CoursePrice";
import { CalendarIcon, UsersIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";
import { formatDate, cn } from "@/lib/format";
import type { CourseCard as Course } from "@/types/api";

export function CourseCard({ course, className }: { course: Course; className?: string }) {
  const discount = discountLabel(course.price);
  const startDate = formatDate(course.batch?.start_date ?? null);
  const seatsLeft = course.batch?.seats_left;

  return (
    <Link
      href={routes.course(course)}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition",
        "hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl hover:shadow-brand/10",
        className,
      )}
    >
      <div className="relative aspect-video overflow-hidden bg-soft">
        {course.thumbnail ? (
          <Image
            src={course.thumbnail}
            alt={course.title}
            fill
            sizes="(min-width: 1280px) 300px, (min-width: 640px) 45vw, 90vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <ThumbnailFallback title={course.title} />
        )}
        {discount && (
          <span className="absolute left-3 top-3 rounded-full bg-brand px-2.5 py-1 text-xs font-bold text-white">{discount}</span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          {course.category && <span className="rounded-full bg-soft px-2.5 py-1 text-brand-purple">{course.category.name}</span>}
          {course.level && <span className="text-muted">{course.level}</span>}
        </div>

        <h3 className="line-clamp-2 text-base font-semibold leading-snug text-ink group-hover:text-brand">{course.title}</h3>

        {course.batch && (
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
            {startDate && (
              <span className="inline-flex items-center gap-1">
                <CalendarIcon className="size-3.5" /> Starts {startDate}
              </span>
            )}
            {typeof seatsLeft === "number" && (
              <span className={cn("inline-flex items-center gap-1", seatsLeft <= 10 && "font-semibold text-brand")}>
                <UsersIcon className="size-3.5" /> {seatsLeft > 0 ? `${seatsLeft} seats left` : "Batch full"}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-line pt-3">
          <CoursePrice price={course.price} />
          <span className="text-sm font-semibold text-brand-purple">Details →</span>
        </div>
      </div>
    </Link>
  );
}

function ThumbnailFallback({ title }: { title: string }) {
  return (
    <div className="bg-brand-gradient flex size-full items-center justify-center p-6">
      <span className="line-clamp-2 text-center font-heading text-lg font-semibold text-white">{title}</span>
    </div>
  );
}
