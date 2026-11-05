"use client";

import { useEffect, useRef } from "react";
import { CoursePrice } from "./CoursePrice";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { routes } from "@/config/site";
import { trackEvent } from "@/lib/pixel";
import type { CoursePrice as Price } from "@/types/api";

type Props = {
  course: { id: number; title: string; price: Price | null };
  /** Override the default checkout link if needed. */
  href?: string;
};

/**
 * Bottom bar for the course details page: price + ENROLL NOW.
 * Not used on the landing page. Drop it into the course details page later:
 *   <StickyEnrollBar course={course} />
 *
 * It sets the CSS variable --sticky-bar-h on <html>, so floating buttons
 * (WhatsApp, corner popup) move up and are not covered by the bar.
 */
export function StickyEnrollBar({ course, href }: Props) {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() => root.style.setProperty("--sticky-bar-h", `${bar.offsetHeight}px`));
    observer.observe(bar);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--sticky-bar-h");
    };
  }, []);

  const onEnroll = () =>
    trackEvent("InitiateCheckout", {
      content_ids: [String(course.id)],
      content_name: course.title,
      value: course.price?.final ?? 0,
      currency: "BDT",
    });

  return (
    <div ref={barRef} className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur">
      <Container className="flex items-center justify-between gap-4 py-3">
        <div className="min-w-0">
          <p className="hidden truncate text-sm font-medium text-ink sm:block">{course.title}</p>
          <CoursePrice price={course.price} size="lg" />
        </div>
        <LinkButton href={href ?? routes.enroll(course)} size="lg" onClick={onEnroll} className="shrink-0 uppercase tracking-wide">
          Enroll now
        </LinkButton>
      </Container>
    </div>
  );
}
