import Link from "next/link";
import { Stars } from "./Stars";
import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";
import { EnrollLink } from "@/components/site/cart/EnrollLink";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { BookIcon, CalendarIcon, ClockIcon, LiveIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";
import { formatDuration, plural, type CourseTotals } from "@/lib/course";
import { formatDate } from "@/lib/format";
import type { CourseDetail } from "@/types/api";

/**
 * Dark top band of the course page. On wide screens its right side stays empty:
 * the enroll card (EnrollCard) sits there, overlapping the band (see the course page).
 */
export function CourseHero({ course, totals, crumbs }: { course: CourseDetail; totals: CourseTotals; crumbs: Crumb[] }) {
  const batch = course.upcoming_batches[0];
  const facts = [
    batch?.start_date && { icon: CalendarIcon, label: "Start date", value: formatDate(batch.start_date) },
    totals.days > 0 && { icon: ClockIcon, label: "Duration", value: formatDuration(totals.days) },
    totals.modules > 0 && { icon: BookIcon, label: "Modules", value: String(totals.modules) },
    totals.items.live > 0 && { icon: LiveIcon, label: "Live classes", value: String(totals.items.live) },
  ].filter((f): f is { icon: typeof CalendarIcon; label: string; value: string } => Boolean(f && f.value));

  return (
    <section className="relative overflow-hidden bg-ink text-white">
      {/* brand glows + a faint grid */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 -top-40 size-[30rem] rounded-full bg-brand/30 blur-3xl" />
        <div className="absolute -bottom-48 right-1/4 size-[26rem] rounded-full bg-brand-purple/30 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(255_255_255/0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.04)_1px,transparent_1px)] bg-[size:48px_48px]" />
      </div>

      <Container className="relative grid gap-10 pb-12 pt-[calc(var(--nav-h)+2.5rem)] lg:min-h-[26rem] lg:grid-cols-[minmax(0,1fr)_24rem] lg:pb-16">
        <div>
          <Breadcrumbs items={crumbs} tone="light" />

          <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-semibold">
            {course.category && (
              <Link href={routes.category(course.category.slug)} className="rounded-full bg-white/10 px-3 py-1 text-white ring-1 ring-white/15 hover:bg-white/20">
                {course.category.name}
              </Link>
            )}
            {course.level && <span className="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15">{course.level}</span>}
            {batch && <span className="rounded-full bg-green-500/15 px-3 py-1 text-green-300 ring-1 ring-green-400/30">{batch.name} enrolling now</span>}
          </div>

          <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">{course.title}</h1>

          {course.description && <p className="mt-4 max-w-2xl whitespace-pre-line text-base leading-relaxed text-white/75 sm:text-lg">{course.description}</p>}

          {course.rating.count > 0 && (
            <a href="#reviews" className="mt-5 inline-flex items-center gap-2 text-sm text-white/80 hover:text-white">
              <span className="font-bold text-amber-300">{course.rating.avg.toFixed(1)}</span>
              <Stars rating={course.rating.avg} className="text-white" />
              <span>({plural(course.rating.count, "review")})</span>
            </a>
          )}

          {facts.length > 0 && (
            <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
              {facts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="rounded-xl bg-white/[0.06] p-3 ring-1 ring-white/10 backdrop-blur">
                  <dt className="flex items-center gap-1.5 text-xs text-white/60">
                    <Icon className="size-3.5" /> {label}
                  </dt>
                  <dd className="mt-1 font-heading text-base font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <EnrollLink item={{ kind: "course", slug: course.slug }} size="lg" className="uppercase tracking-wide" />
            {course.curriculum.length > 0 && (
              <LinkButton href="#curriculum" size="lg" variant="glass">
                View curriculum
              </LinkButton>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
