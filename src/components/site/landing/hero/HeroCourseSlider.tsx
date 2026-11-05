"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { BackgroundGlow } from "./BackgroundGlow";
import { CoursePrice, discountLabel } from "@/components/site/course/CoursePrice";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, UsersIcon } from "@/components/ui/Icons";
import { routes, siteConfig } from "@/config/site";
import { cn, formatDate } from "@/lib/format";
import type { CourseCard } from "@/types/api";

const AUTOPLAY_MS = 5000;

/**
 * Default hero (when the API has no hero): one big full-width card per course,
 * sliding through all courses. Swipe on phones, arrows + dots, auto-play
 * that pauses on hover / touch / focus.
 */
export function HeroCourseSlider({ courses }: { courses: CourseCard[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = courses.length;

  const goTo = useCallback(
    (i: number) => {
      const track = trackRef.current;
      if (!track || count === 0) return;
      const next = (i + count) % count;
      track.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
    },
    [count],
  );

  // keep the dots in sync when the user swipes
  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const i = Math.round(track.scrollLeft / track.clientWidth);
    if (i !== index) setIndex(i);
  };

  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => goTo(index + 1), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, count, index, goTo]);

  return (
    <section className="relative overflow-hidden bg-soft pb-12 pt-24 sm:pt-28">
      <BackgroundGlow />
      <Container className="relative">
        {/* the page needs one h1 for SEO; the slides use h2 */}
        <h1 className="sr-only">
          {siteConfig.name}: {siteConfig.tagline}
        </h1>

        {count === 0 ? (
          <EmptyHero />
        ) : (
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Our courses"
            className="relative"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onTouchStart={() => setPaused(true)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={() => setPaused(false)}
          >
            <div ref={trackRef} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto scroll-smooth">
              {courses.map((course, i) => (
                <div
                  key={course.id}
                  className="w-full shrink-0 snap-center"
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${count}`}
                  aria-hidden={i !== index}
                  inert={i !== index}
                >
                  <HeroSlide course={course} priority={i === 0} />
                </div>
              ))}
            </div>

            {count > 1 && (
              <>
                <SlideArrow side="left" onClick={() => goTo(index - 1)} />
                <SlideArrow side="right" onClick={() => goTo(index + 1)} />
                <div className="mt-6 flex justify-center gap-2">
                  {courses.map((course, i) => (
                    <button
                      key={course.id}
                      type="button"
                      onClick={() => goTo(i)}
                      aria-label={`Show ${course.title}`}
                      aria-current={i === index}
                      className={cn("h-2 rounded-full transition-all", i === index ? "bg-brand-gradient w-8" : "w-2 bg-brand/25 hover:bg-brand/50")}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </Container>
    </section>
  );
}

function HeroSlide({ course, priority }: { course: CourseCard; priority: boolean }) {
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
          <LinkButton href={routes.enroll(course)} size="lg" className="uppercase tracking-wide">
            Enroll now
          </LinkButton>
          <LinkButton href={routes.course(course)} size="lg" variant="outline">
            View details
          </LinkButton>
        </div>
      </div>

      <div className="bg-brand-gradient relative order-1 aspect-video overflow-hidden rounded-2xl lg:order-2">
        {course.thumbnail ? (
          <Image src={course.thumbnail} alt={course.title} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" preload={priority} />
        ) : (
          <span className="absolute inset-0 grid place-items-center p-8 text-center font-heading text-2xl font-semibold text-white">{course.title}</span>
        )}
      </div>
    </article>
  );
}

function SlideArrow({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Previous course" : "Next course"}
      className={cn(
        "absolute top-[calc(50%-1.5rem)] hidden size-12 place-items-center rounded-full border border-line bg-white text-ink shadow-lg transition hover:text-brand md:grid",
        side === "left" ? "-left-4 xl:-left-6" : "-right-4 xl:-right-6",
      )}
    >
      {side === "left" ? <ChevronLeftIcon /> : <ChevronRightIcon />}
    </button>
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
