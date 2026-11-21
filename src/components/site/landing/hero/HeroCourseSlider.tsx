import Image from "next/image";
import { BackgroundGlow } from "./BackgroundGlow";
import { HeroCarousel } from "./HeroCarousel";
import { CoursePrice, discountLabel } from "@/components/site/course/CoursePrice";
import { EnrollLink } from "@/components/site/cart/EnrollLink";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { CalendarIcon, UsersIcon } from "@/components/ui/Icons";
import { routes, siteConfig } from "@/config/site";
import { cn, formatDate } from "@/lib/format";
import type { CourseCard } from "@/types/api";

/**
 * Hero "course list" mode: one big card per course, sliding through all courses.
 * The auto-slide time comes from Website > Hero settings.
 */
export function HeroCourseSlider({ courses, intervalMs }: { courses: CourseCard[]; intervalMs: number | null }) {
  return (
    <section className="relative overflow-hidden bg-soft pb-12 pt-24 sm:pt-28">
      <BackgroundGlow />
      <Container className="relative">
        {/* the page needs one h1 for SEO; the slides use h2 */}
        <h1 className="sr-only">
          {siteConfig.name}: {siteConfig.tagline}
        </h1>

        {courses.length === 0 ? (
          <EmptyHero />
        ) : (
          <HeroCarousel
            label="Our courses"
            variant="card"
            intervalMs={intervalMs}
            slideLabels={courses.map((c) => c.title)}
            slides={courses.map((course, i) => (
              <HeroSlide key={course.id} course={course} first={i === 0} />
            ))}
          />
        )}
      </Container>
    </section>
  );
}

function HeroSlide({ course, first }: { course: CourseCard; first: boolean }) {
  const start = formatDate(course.batch?.start_date ?? null);
  const lastDate = formatDate(course.batch?.enroll_last_date ?? null);
  const seats = course.batch?.seats_left;
  const discount = discountLabel(course.price);

  return (
    <article className="grid h-full items-center gap-6 rounded-3xl border border-line bg-white/80 p-5 shadow-xl shadow-brand/5 backdrop-blur sm:p-8 lg:grid-cols-[1fr_1.1fr] lg:gap-10 lg:p-10">
      <div className="order-2 lg:order-1">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          {course.category && <span className="rounded-full bg-soft px-3 py-1 text-brand-purple">{course.category.name}</span>}
          {course.level && <span className="rounded-full border border-line px-3 py-1 text-muted">{course.level}</span>}
          {discount && <span className="rounded-full bg-brand px-3 py-1 text-white">{discount}</span>}
        </div>

        <h2 className="mt-4 text-3xl font-bold leading-tight text-ink sm:text-4xl lg:text-5xl">{course.title}</h2>

        {course.batch && (
          <ul className="mt-5 flex flex-wrap gap-2 text-sm text-muted">
            {start && (
              <li className="inline-flex items-center gap-1.5 rounded-lg bg-soft px-3 py-1.5">
                <CalendarIcon className="size-4 text-brand" /> Starts {start}
              </li>
            )}
            <li className="rounded-lg bg-soft px-3 py-1.5">{course.batch.name}</li>
            {typeof seats === "number" && (
              <li className={cn("inline-flex items-center gap-1.5 rounded-lg bg-soft px-3 py-1.5", seats <= 10 && "font-semibold text-brand")}>
                <UsersIcon className="size-4 text-brand" /> {seats > 0 ? `${seats} seats left` : "Batch full"}
              </li>
            )}
            {lastDate && <li className="rounded-lg bg-soft px-3 py-1.5">Enroll by {lastDate}</li>}
          </ul>
        )}

        <div className="mt-6">
          <CoursePrice price={course.price} size="lg" />
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <EnrollLink item={{ kind: "course", slug: course.slug }} size="lg" className="uppercase tracking-wide" />
          <LinkButton href={routes.course(course)} size="lg" variant="outline">
            View details
          </LinkButton>
        </div>
      </div>

      <div className="bg-brand-gradient relative order-1 aspect-video overflow-hidden rounded-2xl lg:order-2">
        {course.thumbnail ? (
          <Image src={course.thumbnail} alt={course.title} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" preload={first} />
        ) : (
          <span className="absolute inset-0 grid place-items-center p-8 text-center font-heading text-2xl font-semibold text-white">{course.title}</span>
        )}
      </div>
    </article>
  );
}

function EmptyHero() {
  return (
    <div className="py-16 text-center">
      <p className="text-4xl font-bold text-ink sm:text-5xl">
        Learn skills that <span className="text-brand-gradient">shape your career</span>
      </p>
      <p className="mx-auto mt-4 max-w-xl text-lg text-muted">New courses are coming soon.</p>
    </div>
  );
}
