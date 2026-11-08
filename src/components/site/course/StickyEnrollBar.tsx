"use client";

import { useEffect, useRef } from "react";
import { CoursePrice } from "./CoursePrice";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import type { Offer } from "@/lib/offer";
import { trackEvent } from "@/lib/pixel";

/**
 * Bottom bar of a course's or a combo's page (phones and tablets): price + ENROLL NOW.
 *
 * It sets the CSS variable --sticky-bar-h on <html>, so floating buttons
 * (WhatsApp, corner popup) move up and the page's end (footer) is not covered by the bar.
 */
export function StickyEnrollBar({ offer }: { offer: Offer }) {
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
      content_ids: [offer.pixelId],
      content_name: offer.title,
      value: offer.price?.final ?? 0,
      currency: "BDT",
    });

  return (
    <div ref={barRef} className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur">
      <Container className="flex items-center justify-between gap-4 py-3">
        <div className="min-w-0">
          <p className="hidden truncate text-sm font-medium text-ink sm:block">{offer.title}</p>
          <CoursePrice price={offer.price} size="lg" />
        </div>
        <LinkButton href={offer.href} size="lg" onClick={onEnroll} className="shrink-0 uppercase tracking-wide">
          Enroll now
        </LinkButton>
      </Container>
    </div>
  );
}
