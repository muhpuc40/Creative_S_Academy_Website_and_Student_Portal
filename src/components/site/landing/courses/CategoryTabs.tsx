"use client";

import { useState } from "react";
import { CourseCard } from "@/components/site/course/CourseCard";
import { LinkButton } from "@/components/ui/Button";
import { routes } from "@/config/site";
import { cn } from "@/lib/format";
import type { CategoryWithCourses } from "@/lib/api/courses";

/** Category tabs + course grid. */
export function CategoryTabs({ groups }: { groups: CategoryWithCourses[] }) {
  const [activeId, setActiveId] = useState(groups[0]?.category.id);

  const active = groups.find((g) => g.category.id === activeId) ?? groups[0];

  return (
    <div className="mt-10">
      <div role="tablist" aria-label="Course categories" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:justify-center">
        {groups.map(({ category, total }) => {
          const selected = category.id === active.category.id;
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              id={`tab-${category.id}`}
              aria-selected={selected}
              aria-controls={`panel-${category.id}`}
              onClick={() => setActiveId(category.id)}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition",
                selected ? "bg-brand-gradient border-transparent text-white shadow-md shadow-brand/25" : "border-line bg-white text-ink hover:border-brand/40 hover:text-brand",
              )}
            >
              {category.name}
              <span className={cn("ml-1.5 text-xs", selected ? "text-white/80" : "text-muted")}>({total})</span>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`panel-${active.category.id}`}
        aria-labelledby={`tab-${active.category.id}`}
        className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {active.courses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>

      {active.total > active.courses.length && (
        <div className="mt-8 flex justify-center">
          <LinkButton href={routes.category(active.category.slug)} variant="outline">
            View all {active.total} {active.category.name} courses
          </LinkButton>
        </div>
      )}
    </div>
  );
}
