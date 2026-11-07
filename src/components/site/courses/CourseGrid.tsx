import { CourseCard } from "@/components/site/course/CourseCard";
import type { CourseCard as Course } from "@/types/api";

/** Course cards, 4 per row on wide screens (same cards as the landing page). */
export function CourseGrid({ courses }: { courses: Course[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} />
      ))}
    </div>
  );
}

/** Grey placeholder cards while the courses load. */
export function CourseGridSkeleton() {
  return (
    <div aria-hidden className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-line bg-white">
          <div className="aspect-video animate-pulse bg-soft" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-1/3 animate-pulse rounded-full bg-soft" />
            <div className="h-4 w-4/5 animate-pulse rounded-full bg-soft" />
            <div className="h-4 w-1/2 animate-pulse rounded-full bg-soft" />
          </div>
        </div>
      ))}
    </div>
  );
}
