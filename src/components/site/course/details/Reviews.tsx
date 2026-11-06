"use client";

import { useState } from "react";
import { CourseSection } from "./CourseSection";
import { Stars } from "./Stars";
import { formatDate, initials } from "@/lib/format";
import { plural } from "@/lib/course";
import type { CourseDetail } from "@/types/api";

/** How many reviews show before "Show more reviews". */
const FIRST = 3;

/** Rating summary + the latest reviews (the API sends up to 5): 3 at first, the rest on click. */
export function Reviews({ rating, reviews }: { rating: CourseDetail["rating"]; reviews: CourseDetail["reviews"] }) {
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? reviews : reviews.slice(0, FIRST);

  return (
    <CourseSection id="reviews" title="Student reviews">
      <div className="grid gap-5 md:grid-cols-[12rem_minmax(0,1fr)]">
        <div className="flex flex-col items-center justify-center rounded-2xl bg-soft p-6 text-center">
          <p className="text-brand-gradient font-heading text-5xl font-bold">{rating.avg.toFixed(1)}</p>
          <Stars rating={rating.avg} className="mt-2 text-muted" />
          <p className="mt-2 text-sm text-muted">{plural(rating.count, "review")}</p>
        </div>

        <div>
          <ul className="space-y-3">
            {shown.map((review, i) => (
              <li key={`${review.name}-${i}`} className="rounded-2xl border border-line bg-white p-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-soft font-heading text-xs font-bold text-brand-purple">
                    {initials(review.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{review.name ?? "Student"}</p>
                    <div className="flex items-center gap-2">
                      <Stars rating={review.rating} className="text-muted" />
                      {review.date && <span className="text-xs text-muted">{formatDate(review.date)}</span>}
                    </div>
                  </div>
                </div>
                {review.comment && <p className="mt-3 text-sm leading-relaxed text-ink/80">{review.comment}</p>}
              </li>
            ))}
          </ul>
          {reviews.length > FIRST && (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              aria-expanded={showAll}
              className="mt-4 w-full rounded-full border border-line py-2.5 text-sm font-semibold text-brand-purple transition hover:border-brand/40 hover:bg-soft"
            >
              {showAll ? "Show fewer reviews" : `Show more reviews (${reviews.length - FIRST})`}
            </button>
          )}
        </div>
      </div>
    </CourseSection>
  );
}
